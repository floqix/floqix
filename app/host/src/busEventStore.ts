// The events that the event bus has received, on disk, along with when each was removed from it,
// for the app to list on its Performance page. The bus tells it of both itself (see EventBus).
// It's no subscriber, as one that's handed an event that stays until it's consumed consumes it.
//
// They're in an SQLite database in the host server's data folder, so they outlast the server, and
// two servers can write to it at once, as on the local machine, where two copies of the app can
// share that folder. Nothing deletes any of them yet.
//
// What the store can't write, such as when the disk is full, is only logged: the bus passes the
// event on all the same. It opens the database as it first needs it, and tries again the next
// time when it can't, so the server starts and runs without it too.
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { BusEvent } from './bus-events/busEvent.ts';
import type { BusEventList } from './interfaces/BusEventList.ts';
import type { StoredBusEvent } from './interfaces/StoredBusEvent.ts';

// An event as the database has it.
type EventRow = Pick<StoredBusEvent, 'id' | 'type' | 'receivedAt'> & { metadata: string; onBus: number; removedAt: number | null };

export class BusEventStore {
  // The database's file, in the data folder.
  private static readonly FILE = 'bus-events.db';

  // How long a write waits for another server's to end, in ms.
  private static readonly BUSY_MS = 250;

  // With a write-ahead log, a write waits neither for the disk nor for a read, and the database
  // stays intact when the machine loses power, though the last events may be missing. An event
  // that isn't on the bus may have no removed_at (see recover).
  private static readonly SCHEMA = `
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      metadata TEXT NOT NULL,
      received_at INTEGER NOT NULL,
      on_bus INTEGER NOT NULL,
      removed_at INTEGER
    ) STRICT;
    CREATE INDEX IF NOT EXISTS events_as_listed ON events (on_bus, received_at);
  `;

  private readonly folder: string;
  private readonly log: (message: string) => void;
  // The database, once it has been needed, until the store closes.
  private opened: DatabaseSync | undefined;
  private closed = false;
  // The ID in the database of each event that's on the bus now.
  private readonly idsOnBus = new Map<BusEvent, number | bigint>();

  // The store in folder, the server's data folder, which is made if it isn't there. log is told
  // of what can't be written.
  constructor(folder: string, log: (message: string) => void = () => {}) {
    this.folder = folder;
    this.log = log;
  }

  // The bus has received event.
  received(event: BusEvent) {
    this.write(event, (database) => {
      const { lastInsertRowid } = database
        .prepare('INSERT INTO events (type, metadata, received_at, on_bus) VALUES (?, ?, ?, 1)')
        .run(event.constructor.name, BusEventStore.metadataOf(event), Date.now());
      this.idsOnBus.set(event, lastInsertRowid);
    });
  }

  // The bus has removed event.
  removed(event: BusEvent) {
    const id = this.idsOnBus.get(event);
    // It couldn't be written as it came.
    if (id === undefined) return;
    this.idsOnBus.delete(event);
    this.write(event, (database) => {
      database.prepare('UPDATE events SET on_bus = 0, removed_at = ? WHERE id = ?').run(Date.now(), id);
    });
  }

  // The newest events, up to limit of them, or undefined when that list is the one whose
  // revision is seen. It throws when the database can't be read.
  list(limit: number, seen?: string): BusEventList | undefined {
    const database = this.database();
    const revision = BusEventStore.revisionOf(database, limit);
    if (revision === seen) return undefined;
    // Only this class writes to the database, with the types that SCHEMA gives the columns.
    const rows = database
      .prepare(
        `SELECT id, type, metadata, received_at AS receivedAt, on_bus AS onBus, removed_at AS removedAt
        FROM events ORDER BY on_bus DESC, received_at DESC, id DESC LIMIT ?`,
      )
      .all(limit) as EventRow[];
    // Counts are numbers.
    const counts = database
      .prepare('SELECT (SELECT count(*) FROM events) AS count, (SELECT count(*) FROM events WHERE on_bus = 1) AS onBus')
      .get() as Pick<BusEventList, 'count' | 'onBus'>;
    return { events: rows.map(BusEventStore.eventOf), ...counts, revision };
  }

  // The server stops, and with it the bus, so the events that are still on it are gone too. The
  // store writes nothing more.
  close() {
    for (const event of [...this.idsOnBus.keys()]) this.removed(event);
    this.closed = true;
    this.opened?.close();
    this.opened = undefined;
  }

  // Has change write what has happened to event, and logs why when it can't.
  private write(event: BusEvent, change: (database: DatabaseSync) => void) {
    if (this.closed) return;
    try {
      change(this.database());
    } catch (error) {
      this.log(`couldn't store ${event.constructor.name}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private database() {
    if (this.closed) throw new Error('The host server is stopping.');
    this.opened ??= this.open();
    return this.opened;
  }

  private open() {
    fs.mkdirSync(this.folder, { recursive: true });
    const database = new DatabaseSync(path.join(this.folder, BusEventStore.FILE), { timeout: BusEventStore.BUSY_MS });
    try {
      database.exec(BusEventStore.SCHEMA);
      BusEventStore.recover(database);
    } catch (error) {
      database.close();
      throw error;
    }
    return database;
  }

  // The events that were on the bus as a server was killed are gone with it, at a time that no
  // one knows. One that's on the bus of another server that shares the database still gets its
  // time, as that server removes it.
  private static recover(database: DatabaseSync) {
    database.exec('UPDATE events SET on_bus = 0 WHERE on_bus = 1');
  }

  // Tells the first limit of the events in database from what they are once another has come, or
  // one has been removed, or the oldest deleted, and from those of any other database. It reads
  // only the ends of the table, as it's asked for over and over, and counting every event would
  // take longer the more there are.
  private static revisionOf(database: DatabaseSync, limit: number) {
    const parts = database
      .prepare(
        `SELECT
          (SELECT min(id) FROM events) AS oldest,
          (SELECT max(id) FROM events) AS newest,
          (SELECT received_at FROM events ORDER BY id DESC LIMIT 1) AS newestReceivedAt,
          (SELECT count(*) FROM events WHERE on_bus = 1) AS onBus`,
      )
      .get();
    return [...Object.values(parts ?? {}), limit].join('-');
  }

  // The details of event that its class has, as JSON.
  private static metadataOf(event: BusEvent) {
    const { occurredAt, retention, ...metadata } = event;
    return JSON.stringify(metadata);
  }

  private static eventOf({ id, type, metadata, receivedAt, onBus, removedAt }: EventRow): StoredBusEvent {
    return {
      id,
      type,
      // It was written by metadataOf.
      metadata: JSON.parse(metadata) as StoredBusEvent['metadata'],
      receivedAt,
      onBus: onBus === 1,
      ...(removedAt === null ? {} : { removedAt }),
    };
  }
}
