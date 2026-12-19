# Security policy

## Supported versions

Security fixes go into the latest release.

| Version | Supported |
|---|---|
| 2.x | :white_check_mark: |
| 1.x | :x: |

## Scope

ngx-app-tour runs in the browser, inside your Angular app. Issues of interest include, for example:

- step content with `html: true` getting past Angular's sanitizer,
- a tour reading or writing storage keys outside its `ngx-app-tour:` prefix,
- anything that lets page content run code through the library.

Content you pass to a step is your app's content: rendering HTML you marked as trusted isn't a vulnerability in itself.

## Reporting a vulnerability

Please report privately through GitHub's [private vulnerability reporting](https://github.com/hamdiwanis/ngx-app-tour/security/advisories/new), not a public issue. Include the version, browser and steps to reproduce.

You can expect an acknowledgement within a week. Once a fix is ready, it's released and the advisory is published, crediting you unless you prefer otherwise.
