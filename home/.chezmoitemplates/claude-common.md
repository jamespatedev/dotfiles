## Repo sessions
- Each repo has one Claude session, named exactly after the repo (`winnow-desktop`, `homelab`). When a
  coordinating session (like `ops`) hands a repo a new task, it messages that repo's running session; if there
  isn't one, it opens a new tab in the `repos` Rex session, in the repo's directory, and starts Claude there with
  the task. Name the tab and the Claude session (`-n`) exactly after the repo, not after the task.
