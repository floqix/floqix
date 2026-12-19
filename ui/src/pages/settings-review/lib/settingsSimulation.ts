import { useEffect, useState } from 'react';

// A pretend app for the design review's demos: whether the update banner is still up,
// whether Settings is open, whether a newer version waits (or the app runs the latest),
// a check for updates under way, when the app last checked, and whether Update was
// clicked. Nothing is checked, downloaded or opened: each step only waits. Each demo has
// its own, through useSettingsSimulation, which starts with 1.2.0 found while 1.1.0 runs
// and the banner up.
export class SettingsSimulation {
  // The version the app runs, and the newer one it finds.
  static readonly RUNNING = '1.1.0';
  static readonly LATEST = '1.2.0';

  // What the newer version's notes say changed.
  static readonly CHANGES = [
    'Send the whole queue at once when you stop Claude',
    "Give each chat's claude the skills installed in its session",
    "Say that Claude loads a skill in the sessions it's installed in",
  ];

  // How long a pretend check for updates takes, in ms.
  private static readonly CHECK_MS = 1200;

  static useSettingsSimulation() {
    const [bannerUp, setBannerUp] = useState(true);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [upToDate, setUpToDate] = useState(false);
    const [checking, setChecking] = useState(false);
    const [checkedJustNow, setCheckedJustNow] = useState(false);
    const [updateClicked, setUpdateClicked] = useState(false);

    useEffect(() => {
      if (!checking) return undefined;
      const timer = window.setTimeout(() => {
        setChecking(false);
        setCheckedJustNow(true);
      }, SettingsSimulation.CHECK_MS);
      return () => window.clearTimeout(timer);
    }, [checking]);

    function closeBanner() {
      setBannerUp(false);
    }

    function openSettings() {
      setSettingsOpen(true);
    }

    function closeSettings() {
      setSettingsOpen(false);
    }

    function check() {
      setChecking(true);
    }

    function update() {
      setUpdateClicked(true);
    }

    // Whether a newer version waits (false) or the app runs the latest (true), as the
    // switch over the demo picks. The banner only shows while one waits.
    function pretendUpToDate(value: boolean) {
      setUpToDate(value);
      setUpdateClicked(false);
    }

    function startOver() {
      setBannerUp(true);
      setSettingsOpen(false);
      setChecking(false);
      setCheckedJustNow(false);
      setUpdateClicked(false);
    }

    return {
      bannerUp: bannerUp && !upToDate,
      settingsOpen,
      upToDate,
      checking,
      checkedJustNow,
      updateClicked,
      closeBanner,
      openSettings,
      closeSettings,
      check,
      update,
      pretendUpToDate,
      startOver,
    };
  }
}
