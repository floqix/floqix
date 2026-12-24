// What a drag over the app carries, for what takes files dropped on it, such as the chat's
// text box and a task's page.
export class FileDrop {
  // Whether a drag carries files, the only drag they take: text dragged into a field goes
  // into it as usual.
  static hasFiles(data: DataTransfer): boolean {
    return data.types.includes('Files');
  }

  // The files in a drop. A folder in it is left out: only files attach.
  static files(data: DataTransfer): File[] {
    return Array.from(data.items)
      .filter((item) => item.kind === 'file' && !item.webkitGetAsEntry()?.isDirectory)
      .map((item) => item.getAsFile())
      .filter((file) => file !== null);
  }
}
