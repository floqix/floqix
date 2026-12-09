# ErrorBoundary

What takes the place of a part of the app that crashed: "The app hit an unexpected error.", with Try again, which draws the part again, and Reload, which reloads the page, in place of the sidebar or the chat that crashed (`CrashPanel`). The rest of the app goes on, claude's runs included.

A crash anywhere else, such as in the title bar, takes the whole window: "The app hit an unexpected error." over "Restart the app if this keeps happening." (`PageCrash`), rather than an empty window. On Windows the window still moves by its top edge, where the title bar was.

- Both show the error itself under the message, in monospace, as the user asked, so that a crash says what went wrong.
