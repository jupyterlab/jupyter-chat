# Changelog

<!-- <START NEW CHANGELOG ENTRY> -->

## 0.26.3

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.26.2...103d7d4c2a1dd5784d2cb3a1f324b7f261876318))

### Enhancements made

- fix(code-blocks): clean up copy button timeout on unmount and sync aria-label with state [#594](https://github.com/jupyterlab/jupyter-chat/pull/594) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet))

### Bugs fixed

- Share package @emotion/react as singleton in the extension [#602](https://github.com/jupyterlab/jupyter-chat/pull/602) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- fix: register the chat file type with the file content type (#595) [#596](https://github.com/jupyterlab/jupyter-chat/pull/596) ([@Anurag1428](https://github.com/Anurag1428), [@brichet](https://github.com/brichet))
- perf: use stable keys for attachment previews to avoid unmounting on re-render [#593](https://github.com/jupyterlab/jupyter-chat/pull/593) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet))
- Do not stack a message under a hidden deleted message [#589](https://github.com/jupyterlab/jupyter-chat/pull/589) ([@burrows99](https://github.com/burrows99), [@brichet](https://github.com/brichet))
- Fix removing attachments when editing a message [#587](https://github.com/jupyterlab/jupyter-chat/pull/587) ([@burrows99](https://github.com/burrows99), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Fix message overflow and mention style with JupyterLab >= 4.6.7 [#605](https://github.com/jupyterlab/jupyter-chat/pull/605) ([@brichet](https://github.com/brichet))
- Make license header workflow a read-only check [#597](https://github.com/jupyterlab/jupyter-chat/pull/597) ([@jasongrout](https://github.com/jasongrout), [@brichet](https://github.com/brichet))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 2 updates [#606](https://github.com/jupyterlab/jupyter-chat/pull/606) ([@brichet](https://github.com/brichet))
- Bump tar from 7.5.22 to 7.5.24 in /ui-tests in the npm_and_yarn group across 1 directory [#601](https://github.com/jupyterlab/jupyter-chat/pull/601) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-11-27&to=2026-12-11&type=c))

@Anurag1428 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AAnurag1428+updated%3A2026-11-27..2026-12-11&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-11-27..2026-12-11&type=Issues)) | @burrows99 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aburrows99+updated%3A2026-11-27..2026-12-11&type=Issues)) | @jasongrout ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajasongrout+updated%3A2026-11-27..2026-12-11&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-11-27..2026-12-11&type=Issues)) | @Yash990-bit ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AYash990-bit+updated%3A2026-11-27..2026-12-11&type=Issues))

<!-- <END NEW CHANGELOG ENTRY> -->

## 0.26.2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.26.1...39d33768ed2d2452a3814ef0d152778a8c32120c))

### Bugs fixed

- Do not rely on dirty state anymore [#584](https://github.com/jupyterlab/jupyter-chat/pull/584) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot), [@jtpio](https://github.com/jtpio))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-11-19&to=2026-11-27&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-11-19..2026-11-27&type=Issues)) | @Copilot ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ACopilot+updated%3A2026-11-19..2026-11-27&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-11-19..2026-11-27&type=Issues))

## 0.26.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.26.0...5d0b4357c201c97be8b46099f673fb31c5a1be72))

### Enhancements made

- Allow sending with selection when input is empty [#577](https://github.com/jupyterlab/jupyter-chat/pull/577) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet))

### Bugs fixed

- Skip the chat WebSocket when there is no chat server [#585](https://github.com/jupyterlab/jupyter-chat/pull/585) ([@jtpio](https://github.com/jtpio), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Drop Python 3.10, add Python 3.15 [#582](https://github.com/jupyterlab/jupyter-chat/pull/582) ([@jtpio](https://github.com/jtpio), [@brichet](https://github.com/brichet))
- Disconnect model.valueChanged on ChatInput unmount [#578](https://github.com/jupyterlab/jupyter-chat/pull/578) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 3 updates [#579](https://github.com/jupyterlab/jupyter-chat/pull/579) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-11-03&to=2026-11-19&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-11-03..2026-11-19&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-11-03..2026-11-19&type=Issues)) | @Yash990-bit ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AYash990-bit+updated%3A2026-11-03..2026-11-19&type=Issues))

## 0.26.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.3...021c6d38da6c154844e5e81867c19c89a138425a))

### Enhancements made

- Use a Jupyterlab reactive toolbar as chat input toolbar [#568](https://github.com/jupyterlab/jupyter-chat/pull/568) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Bugs fixed

- Allow copying code blocks when activeCellManager is null [#573](https://github.com/jupyterlab/jupyter-chat/pull/573) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet))
- Add unique react key to the items of the message toolbar [#570](https://github.com/jupyterlab/jupyter-chat/pull/570) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump `@jupyter/eslint-plugin` to `^1.4.0` and switch plugin IDs to kebab-case [#496](https://github.com/jupyterlab/jupyter-chat/pull/496) ([@Darshan808](https://github.com/Darshan808), [@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet), [@krassowski](https://github.com/krassowski))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 1 update [#574](https://github.com/jupyterlab/jupyter-chat/pull/574) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-10-21&to=2026-11-03&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-10-21..2026-11-03&type=Issues)) | @Darshan808 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ADarshan808+updated%3A2026-10-21..2026-11-03&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-10-21..2026-11-03&type=Issues)) | @krassowski ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2026-10-21..2026-11-03&type=Issues)) | @MUFFANUJ ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AMUFFANUJ+updated%3A2026-10-21..2026-11-03&type=Issues)) | @Yash990-bit ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AYash990-bit+updated%3A2026-10-21..2026-11-03&type=Issues))

## 0.25.3

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.2...d363c7c319b5fd39cf6e690e8ade15517a335400))

### Enhancements made

- Sort numbered chat names naturally [#564](https://github.com/jupyterlab/jupyter-chat/pull/564) ([@nightcityblade](https://github.com/nightcityblade), [@brichet](https://github.com/brichet))
- Fix #176: Do not show commands menu when user is typing in a code block [#542](https://github.com/jupyterlab/jupyter-chat/pull/542) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Bugs fixed

- Fix message overflow [#569](https://github.com/jupyterlab/jupyter-chat/pull/569) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Fix navigation with hidden deleted messages [#567](https://github.com/jupyterlab/jupyter-chat/pull/567) ([@nightcityblade](https://github.com/nightcityblade), [@brichet](https://github.com/brichet))

### Other merged PRs

- Bump shell-quote from 1.10.0 to 1.12.0 in the npm_and_yarn group across 1 directory [#563](https://github.com/jupyterlab/jupyter-chat/pull/563) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-10-13&to=2026-10-21&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-10-13..2026-10-21&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-10-13..2026-10-21&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-10-13..2026-10-21&type=Issues)) | @nightcityblade ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anightcityblade+updated%3A2026-10-13..2026-10-21&type=Issues)) | @Yash990-bit ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AYash990-bit+updated%3A2026-10-13..2026-10-21&type=Issues))

## 0.25.2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.1...3fd58c14bdd91b18860e7ea73506ae45e42de2fa))

### Bugs fixed

- Allow multiple frontend users with the same client in WS chat [#558](https://github.com/jupyterlab/jupyter-chat/pull/558) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot), [@jtpio](https://github.com/jtpio))
- Read and write .chat files as UTF-8 [#557](https://github.com/jupyterlab/jupyter-chat/pull/557) ([@am-3](https://github.com/am-3), [@brichet](https://github.com/brichet), [@claude](https://github.com/claude), [@dlqqq](https://github.com/dlqqq))
- Fix edited flag for bot when using websocket [#550](https://github.com/jupyterlab/jupyter-chat/pull/550) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Maintenance and upkeep improvements

- Add unit tests on WS handler [#566](https://github.com/jupyterlab/jupyter-chat/pull/566) ([@brichet](https://github.com/brichet))
- Fix flaky e2e test on attachments [#561](https://github.com/jupyterlab/jupyter-chat/pull/561) ([@brichet](https://github.com/brichet))
- Optimize new cell attachment verification (#252) [#552](https://github.com/jupyterlab/jupyter-chat/pull/552) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet))
- Update the shared model from WS handler [#538](https://github.com/jupyterlab/jupyter-chat/pull/538) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Documentation improvements

- Add JupyterLite documentation on chat commands (#178) [#551](https://github.com/jupyterlab/jupyter-chat/pull/551) ([@Yash990-bit](https://github.com/Yash990-bit), [@brichet](https://github.com/brichet))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 2 updates [#560](https://github.com/jupyterlab/jupyter-chat/pull/560) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 2 directories with 1 update [#555](https://github.com/jupyterlab/jupyter-chat/pull/555) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-09-17&to=2026-10-13&type=c))

@am-3 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aam-3+updated%3A2026-09-17..2026-10-13&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-09-17..2026-10-13&type=Issues)) | @claude ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aclaude+updated%3A2026-09-17..2026-10-13&type=Issues)) | @Copilot ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ACopilot+updated%3A2026-09-17..2026-10-13&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-09-17..2026-10-13&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-09-17..2026-10-13&type=Issues)) | @Yash990-bit ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AYash990-bit+updated%3A2026-09-17..2026-10-13&type=Issues))

## 0.25.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0...512c81de50cbeea29f3d9ee7a5a89385d60db6a3))

### Enhancements made

- Make the chat input placeholder configurable [#541](https://github.com/jupyterlab/jupyter-chat/pull/541) ([@bsundaram1](https://github.com/bsundaram1), [@brichet](https://github.com/brichet))

### Bugs fixed

- Fix the separator between the welcome message and the chat [#543](https://github.com/jupyterlab/jupyter-chat/pull/543) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Publish awareness events with RTC [#540](https://github.com/jupyterlab/jupyter-chat/pull/540) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Other merged PRs

- Bump the npm_and_yarn group across 1 directory with 4 updates [#544](https://github.com/jupyterlab/jupyter-chat/pull/544) ([@brichet](https://github.com/brichet))
- Bump postcss-selector-parser from 6.1.1 to 6.1.4 in the npm_and_yarn group across 1 directory [#539](https://github.com/jupyterlab/jupyter-chat/pull/539) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-09-03&to=2026-09-17&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-09-03..2026-09-17&type=Issues)) | @bsundaram1 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Absundaram1+updated%3A2026-09-03..2026-09-17&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-09-03..2026-09-17&type=Issues))

## 0.25.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.24.0...9fcf7698d9f839d08b6dc7f28c82f92ee0ef018e))

### API and Breaking Changes

- Add `WsChatModel.keep_alive()` [#535](https://github.com/jupyterlab/jupyter-chat/pull/535) ([@dlqqq](https://github.com/dlqqq))
- Clean up chat WebSocket API [#530](https://github.com/jupyterlab/jupyter-chat/pull/530) ([@dlqqq](https://github.com/dlqqq))
- Make `chat_id` a reliable identifier for every chat [#526](https://github.com/jupyterlab/jupyter-chat/pull/526) ([@dlqqq](https://github.com/dlqqq))

### Enhancements made

- Load and save content from/to file in jupyterlite [#533](https://github.com/jupyterlab/jupyter-chat/pull/533) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Jupyterlite compatibility [#529](https://github.com/jupyterlab/jupyter-chat/pull/529) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Add get_path() to server-side chat models [#525](https://github.com/jupyterlab/jupyter-chat/pull/525) ([@dlqqq](https://github.com/dlqqq))
- Announce the writing indicator to assistive technology [#519](https://github.com/jupyterlab/jupyter-chat/pull/519) ([@opensource-joe](https://github.com/opensource-joe), [@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Implement `YChat.broadcast_writing_status()` [#516](https://github.com/jupyterlab/jupyter-chat/pull/516) ([@dlqqq](https://github.com/dlqqq))
- Emit client connect/disconnect events [#514](https://github.com/jupyterlab/jupyter-chat/pull/514) ([@dlqqq](https://github.com/dlqqq))
- Allow displaying cell output widget as message [#507](https://github.com/jupyterlab/jupyter-chat/pull/507) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Allow updating a message without setting the update state [#503](https://github.com/jupyterlab/jupyter-chat/pull/503) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Server-side ChatManager and message observer [#499](https://github.com/jupyterlab/jupyter-chat/pull/499) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Support server-side writers without YDoc awareness [#497](https://github.com/jupyterlab/jupyter-chat/pull/497) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Make `jupyter-collaboration` optional [#489](https://github.com/jupyterlab/jupyter-chat/pull/489) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Bugs fixed

- Drop the re-broadcast required for writing status in WS chat [#534](https://github.com/jupyterlab/jupyter-chat/pull/534) ([@dlqqq](https://github.com/dlqqq))
- Set ready after load complete [#532](https://github.com/jupyterlab/jupyter-chat/pull/532) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Push user and metadata updates to WS chat clients [#531](https://github.com/jupyterlab/jupyter-chat/pull/531) ([@dlqqq](https://github.com/dlqqq))
- Adopt synced document id under RTC instead of minting a new one [#528](https://github.com/jupyterlab/jupyter-chat/pull/528) ([@dlqqq](https://github.com/dlqqq))
- Fix LabChatModel.id returning undefined due to shadowed accessor [#527](https://github.com/jupyterlab/jupyter-chat/pull/527) ([@dlqqq](https://github.com/dlqqq))
- fix: avoid background tasks for synchronous YChat updates [#521](https://github.com/jupyterlab/jupyter-chat/pull/521) ([@uuzzrm](https://github.com/uuzzrm), [@dlqqq](https://github.com/dlqqq))
- Require `User` to be a dataclass in backend [#518](https://github.com/jupyterlab/jupyter-chat/pull/518) ([@dlqqq](https://github.com/dlqqq))
- Return typed attachments from `YChat.get_attachments()` [#515](https://github.com/jupyterlab/jupyter-chat/pull/515) ([@bhavana-nair](https://github.com/bhavana-nair), [@dlqqq](https://github.com/dlqqq))
- Trigger a rerender of the message when the mime model only is updated [#506](https://github.com/jupyterlab/jupyter-chat/pull/506) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Allow bot users to send empty messages in the frontend [#500](https://github.com/jupyterlab/jupyter-chat/pull/500) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Maintenance and upkeep improvements

- Rename Playwright report artifacts [#536](https://github.com/jupyterlab/jupyter-chat/pull/536) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-14&to=2026-09-02&type=c))

@bhavana-nair ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abhavana-nair+updated%3A2026-08-14..2026-09-02&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-08-14..2026-09-02&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-14..2026-09-02&type=Issues)) | @opensource-joe ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aopensource-joe+updated%3A2026-08-14..2026-09-02&type=Issues)) | @uuzzrm ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Auuzzrm+updated%3A2026-08-14..2026-09-02&type=Issues))

## 0.25.0rc0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.7...9fcf7698d9f839d08b6dc7f28c82f92ee0ef018e))

### API and Breaking Changes

- Add `WsChatModel.keep_alive()` [#535](https://github.com/jupyterlab/jupyter-chat/pull/535) ([@dlqqq](https://github.com/dlqqq))

### Enhancements made

- Load and save content from/to file in jupyterlite [#533](https://github.com/jupyterlab/jupyter-chat/pull/533) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Jupyterlite compatibility [#529](https://github.com/jupyterlab/jupyter-chat/pull/529) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Bugs fixed

- Drop the re-broadcast required for writing status in WS chat [#534](https://github.com/jupyterlab/jupyter-chat/pull/534) ([@dlqqq](https://github.com/dlqqq))
- Set ready after load complete [#532](https://github.com/jupyterlab/jupyter-chat/pull/532) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Maintenance and upkeep improvements

- Rename Playwright report artifacts [#536](https://github.com/jupyterlab/jupyter-chat/pull/536) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-27&to=2026-08-27&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-08-27..2026-08-27&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-27..2026-08-27&type=Issues))

## 0.25.0alpha7

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.6...fccd334abcdd7b13aecafd249b279490144023cd))

### Bugs fixed

- Push user and metadata updates to WS chat clients [#531](https://github.com/jupyterlab/jupyter-chat/pull/531) ([@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-26&to=2026-08-27&type=c))

@dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-26..2026-08-27&type=Issues))

## 0.25.0alpha6

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.5...4acfbaa686ae3c739e080769d6a25a1f20646bfd))

### API and Breaking Changes

- Clean up chat WebSocket API [#530](https://github.com/jupyterlab/jupyter-chat/pull/530) ([@dlqqq](https://github.com/dlqqq))

### Enhancements made

- Allow updating a message without setting the update state [#503](https://github.com/jupyterlab/jupyter-chat/pull/503) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-22&to=2026-08-26&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-08-22..2026-08-26&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-22..2026-08-26&type=Issues))

## 0.25.0alpha5

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.4...83215350ccca7710efaa423399e4ee82c4293745))

### Bugs fixed

- Adopt synced document id under RTC instead of minting a new one [#528](https://github.com/jupyterlab/jupyter-chat/pull/528) ([@dlqqq](https://github.com/dlqqq))
- Fix LabChatModel.id returning undefined due to shadowed accessor [#527](https://github.com/jupyterlab/jupyter-chat/pull/527) ([@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-22&to=2026-08-22&type=c))

@dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-22..2026-08-22&type=Issues))

## 0.25.0alpha4

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.3...2d74a1a74d9401651e62aaabc582f2769b2cc79d))

### API and Breaking Changes

- Make `chat_id` a reliable identifier for every chat [#526](https://github.com/jupyterlab/jupyter-chat/pull/526) ([@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-22&to=2026-08-22&type=c))

@dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-22..2026-08-22&type=Issues))

## 0.25.0alpha3

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.2...5f6bd92b7919f11f6da11005329fce7b9ec7c4b7))

### Enhancements made

- Add get_path() to server-side chat models [#525](https://github.com/jupyterlab/jupyter-chat/pull/525) ([@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-20&to=2026-08-22&type=c))

@dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-20..2026-08-22&type=Issues))

## 0.25.0alpha2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.1...548d31f5e850c14ae277d65410b3b166b41d6ccb))

### Enhancements made

- Implement `YChat.broadcast_writing_status()` [#516](https://github.com/jupyterlab/jupyter-chat/pull/516) ([@dlqqq](https://github.com/dlqqq))

### Bugs fixed

- fix: avoid background tasks for synchronous YChat updates [#521](https://github.com/jupyterlab/jupyter-chat/pull/521) ([@uuzzrm](https://github.com/uuzzrm), [@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-20&to=2026-08-20&type=c))

@dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-20..2026-08-20&type=Issues)) | @uuzzrm ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Auuzzrm+updated%3A2026-08-20..2026-08-20&type=Issues))

## 0.25.0alpha1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.25.0-alpha.0...48946e7ad4d1c5b97db4c1310194cbbd235c2f02))

### Enhancements made

- Announce the writing indicator to assistive technology [#519](https://github.com/jupyterlab/jupyter-chat/pull/519) ([@opensource-joe](https://github.com/opensource-joe), [@dlqqq](https://github.com/dlqqq))
- Emit client connect/disconnect events [#514](https://github.com/jupyterlab/jupyter-chat/pull/514) ([@dlqqq](https://github.com/dlqqq))

### Bugs fixed

- Require `User` to be a dataclass in backend [#518](https://github.com/jupyterlab/jupyter-chat/pull/518) ([@dlqqq](https://github.com/dlqqq))
- Return typed attachments from `YChat.get_attachments()` [#515](https://github.com/jupyterlab/jupyter-chat/pull/515) ([@bhavana-nair](https://github.com/bhavana-nair), [@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-18&to=2026-08-20&type=c))

@bhavana-nair ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abhavana-nair+updated%3A2026-08-18..2026-08-20&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-18..2026-08-20&type=Issues)) | @opensource-joe ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aopensource-joe+updated%3A2026-08-18..2026-08-20&type=Issues))

## 0.25.0alpha0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.24.0...b1eb121061d7408c158e34b70dab59be8e38cda7))

### Enhancements made

- Allow displaying cell output widget as message [#507](https://github.com/jupyterlab/jupyter-chat/pull/507) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Server-side ChatManager and message observer [#499](https://github.com/jupyterlab/jupyter-chat/pull/499) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Support server-side writers without YDoc awareness [#497](https://github.com/jupyterlab/jupyter-chat/pull/497) ([@dlqqq](https://github.com/dlqqq))
- Make `jupyter-collaboration` optional [#489](https://github.com/jupyterlab/jupyter-chat/pull/489) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Bugs fixed

- Trigger a rerender of the message when the mime model only is updated [#506](https://github.com/jupyterlab/jupyter-chat/pull/506) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Allow bot users to send empty messages in the frontend [#500](https://github.com/jupyterlab/jupyter-chat/pull/500) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-14&to=2026-08-18&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-08-14..2026-08-18&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-14..2026-08-18&type=Issues))

## 0.24.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.2...802bf4ad26e9fcf675bd4a2c4bf0dd6a8a2a451a))

### API and Breaking Changes

- Return the sent message's id (or null) in `sendMessage` method [#477](https://github.com/jupyterlab/jupyter-chat/pull/477) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq), [@jtpio](https://github.com/jtpio))

### Bugs fixed

- Explicitly request file/directory content from the contents manager [#484](https://github.com/jupyterlab/jupyter-chat/pull/484) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Maintenance and upkeep improvements

- test: avoid SQLite YStore locks in parallel UI tests [#486](https://github.com/jupyterlab/jupyter-chat/pull/486) ([@uuzzrm](https://github.com/uuzzrm), [@brichet](https://github.com/brichet), [@krassowski](https://github.com/krassowski))
- Bump node-tar from 6.2.1 to 7.5.22 [#485](https://github.com/jupyterlab/jupyter-chat/pull/485) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- ci: run UI tests against JupyterLab \<4.6 and >=4.6 via matrix [#473](https://github.com/jupyterlab/jupyter-chat/pull/473) ([@dlqqq](https://github.com/dlqqq), [@krassowski](https://github.com/krassowski))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 1 update [#482](https://github.com/jupyterlab/jupyter-chat/pull/482) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-10&to=2026-08-14&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-08-10..2026-08-14&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-10..2026-08-14&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-08-10..2026-08-14&type=Issues)) | @krassowski ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2026-08-10..2026-08-14&type=Issues)) | @uuzzrm ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Auuzzrm+updated%3A2026-08-10..2026-08-14&type=Issues))

## 0.24.0alpha0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.2...cb5bb5271c2c3f2e718786f9a00a6de9f74bebfa))

### API and Breaking Changes

- Return the sent message's id (or null) in `sendMessage` method [#477](https://github.com/jupyterlab/jupyter-chat/pull/477) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq), [@jtpio](https://github.com/jtpio))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 1 update [#482](https://github.com/jupyterlab/jupyter-chat/pull/482) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-08-10&to=2026-08-12&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-08-10..2026-08-12&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-08-10..2026-08-12&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-08-10..2026-08-12&type=Issues))

## 0.23.2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.1...748ef703ea4151550a45e56a68e18f97b5a2d977))

### Bugs fixed

- [Bug] Fix chat rename dropping the file's directory [#470](https://github.com/jupyterlab/jupyter-chat/pull/470) ([@bsundaram1](https://github.com/bsundaram1), [@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Maintenance and upkeep improvements

- Improve jupyter-collaboration v5 compatibility [#478](https://github.com/jupyterlab/jupyter-chat/pull/478) ([@krassowski](https://github.com/krassowski), [@brichet](https://github.com/brichet))
- Revert "Revert dependency bumps to support jupyterlab \<4.6 (#472)" [#475](https://github.com/jupyterlab/jupyter-chat/pull/475) ([@krassowski](https://github.com/krassowski), [@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 6 updates [#481](https://github.com/jupyterlab/jupyter-chat/pull/481) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 2 directories with 1 update [#469](https://github.com/jupyterlab/jupyter-chat/pull/469) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-07-30&to=2026-08-10&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-07-30..2026-08-10&type=Issues)) | @bsundaram1 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Absundaram1+updated%3A2026-07-30..2026-08-10&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-07-30..2026-08-10&type=Issues)) | @krassowski ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2026-07-30..2026-08-10&type=Issues))

## 0.23.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.0...a926ce508bbf31c4391c2cfdaec569ef169646c7))

### Maintenance and upkeep improvements

- Revert dependency bumps to support jupyterlab \<4.6 [#472](https://github.com/jupyterlab/jupyter-chat/pull/472) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq), [@krassowski](https://github.com/krassowski))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-07-22&to=2026-07-30&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-07-22..2026-07-30&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-07-22..2026-07-30&type=Issues)) | @krassowski ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2026-07-22..2026-07-30&type=Issues))

## 0.23.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/v0.22.1...1bfd1e2939f4b34a3a9c7f3b9031092a9770f0a1))

### API and Breaking Changes

- Use partial message content to send message [#455](https://github.com/jupyterlab/jupyter-chat/pull/455) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Configurable chat toolbar in side panel [#445](https://github.com/jupyterlab/jupyter-chat/pull/445) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Enhancements made

- Show a "New chat" label next to the "+" button in the chat panel [#468](https://github.com/jupyterlab/jupyter-chat/pull/468) ([@andrii-i](https://github.com/andrii-i), [@dlqqq](https://github.com/dlqqq))
- Expose awareness on IChatModel and IChatContext [#467](https://github.com/jupyterlab/jupyter-chat/pull/467) ([@andrii-i](https://github.com/andrii-i), [@dlqqq](https://github.com/dlqqq))
- Skip bot users in mention suggestions [#466](https://github.com/jupyterlab/jupyter-chat/pull/466) ([@andrii-i](https://github.com/andrii-i), [@dlqqq](https://github.com/dlqqq))
- Add message metadata to the input model [#465](https://github.com/jupyterlab/jupyter-chat/pull/465) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Improve the cell attachment opener [#450](https://github.com/jupyterlab/jupyter-chat/pull/450) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot), [@nakul-py](https://github.com/nakul-py))
- Add "New Chat" entry to the file browser context menu [#447](https://github.com/jupyterlab/jupyter-chat/pull/447) ([@vincentye38](https://github.com/vincentye38), [@brichet](https://github.com/brichet), [@claude](https://github.com/claude), [@krassowski](https://github.com/krassowski))
- Create the chat ID from frontend if not yet created [#439](https://github.com/jupyterlab/jupyter-chat/pull/439) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot), [@Zsailer](https://github.com/Zsailer))
- Unify chat message submit logic across input handlers [#419](https://github.com/jupyterlab/jupyter-chat/pull/419) ([@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet))
- Improve messages rendering [#403](https://github.com/jupyterlab/jupyter-chat/pull/403) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- [FIX] Message toolbar buttons overlaps with text. [#378](https://github.com/jupyterlab/jupyter-chat/pull/378) ([@nakul-py](https://github.com/nakul-py), [@andrii-i](https://github.com/andrii-i), [@brichet](https://github.com/brichet))

### Bugs fixed

- Remove all observers on `YChat.unobserve()` [#463](https://github.com/jupyterlab/jupyter-chat/pull/463) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Allow Jupyter Collaboration v5 alpha (Jupyter YDoc v4 support) [#462](https://github.com/jupyterlab/jupyter-chat/pull/462) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Bump pycrdt ceiling to \<0.15.0 [#461](https://github.com/jupyterlab/jupyter-chat/pull/461) ([@dlqqq](https://github.com/dlqqq))
- Fix circular import when importing jupyterlab_chat.ychat first [#457](https://github.com/jupyterlab/jupyter-chat/pull/457) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Ensure chat files autosave independently [#442](https://github.com/jupyterlab/jupyter-chat/pull/442) ([@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet))
- Do not dispose of the model when moving the widget from side to main [#423](https://github.com/jupyterlab/jupyter-chat/pull/423) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot))
- Fix chat sidepanel toolbar overflow behavior [#415](https://github.com/jupyterlab/jupyter-chat/pull/415) ([@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump @jupyterlab and @lumino dependencies [#453](https://github.com/jupyterlab/jupyter-chat/pull/453) ([@brichet](https://github.com/brichet), [@Zsailer](https://github.com/Zsailer))
- Compatibility to Jupyterlab 4.6.0 [#452](https://github.com/jupyterlab/jupyter-chat/pull/452) ([@brichet](https://github.com/brichet), [@krassowski](https://github.com/krassowski))
- Fix the UI tests on placeholder by improving the locator [#444](https://github.com/jupyterlab/jupyter-chat/pull/444) ([@brichet](https://github.com/brichet))
- Faster playwright setup on CI [#443](https://github.com/jupyterlab/jupyter-chat/pull/443) ([@brichet](https://github.com/brichet))

### Other merged PRs

- Bump js-yaml from 3.14.2 to 3.15.0 in the npm_and_yarn group across 1 directory [#460](https://github.com/jupyterlab/jupyter-chat/pull/460) ([@dlqqq](https://github.com/dlqqq))
- Bump the npm_and_yarn group across 2 directories with 3 updates [#448](https://github.com/jupyterlab/jupyter-chat/pull/448) ([@brichet](https://github.com/brichet))
- Bump shell-quote from 1.8.1 to 1.8.4 in the npm_and_yarn group across 1 directory [#446](https://github.com/jupyterlab/jupyter-chat/pull/446) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-06-05&to=2026-07-22&type=c))

@andrii-i ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2026-06-05..2026-07-22&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-06-05..2026-07-22&type=Issues)) | @claude ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aclaude+updated%3A2026-06-05..2026-07-22&type=Issues)) | @Copilot ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ACopilot+updated%3A2026-06-05..2026-07-22&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-06-05..2026-07-22&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-06-05..2026-07-22&type=Issues)) | @krassowski ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2026-06-05..2026-07-22&type=Issues)) | @MUFFANUJ ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AMUFFANUJ+updated%3A2026-06-05..2026-07-22&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-06-05..2026-07-22&type=Issues)) | @vincentye38 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Avincentye38+updated%3A2026-06-05..2026-07-22&type=Issues)) | @Zsailer ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AZsailer+updated%3A2026-06-05..2026-07-22&type=Issues))

## 0.23.0alpha4

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.0-alpha.3...1bfd1e2939f4b34a3a9c7f3b9031092a9770f0a1))

### Enhancements made

- Show a "New chat" label next to the "+" button in the chat panel [#468](https://github.com/jupyterlab/jupyter-chat/pull/468) ([@andrii-i](https://github.com/andrii-i), [@dlqqq](https://github.com/dlqqq))
- Expose awareness on IChatModel and IChatContext [#467](https://github.com/jupyterlab/jupyter-chat/pull/467) ([@andrii-i](https://github.com/andrii-i), [@dlqqq](https://github.com/dlqqq))
- Skip bot users in mention suggestions [#466](https://github.com/jupyterlab/jupyter-chat/pull/466) ([@andrii-i](https://github.com/andrii-i), [@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-07-10&to=2026-07-16&type=c))

@andrii-i ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2026-07-10..2026-07-16&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-07-10..2026-07-16&type=Issues))

## 0.23.0alpha3

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.0-alpha.2...151de083be84ca8b4d713f410e989b4c10b7e2f8))

### API and Breaking Changes

- Use partial message content to send message [#455](https://github.com/jupyterlab/jupyter-chat/pull/455) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- Configurable chat toolbar in side panel [#445](https://github.com/jupyterlab/jupyter-chat/pull/445) ([@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))

### Enhancements made

- Add message metadata to the input model [#465](https://github.com/jupyterlab/jupyter-chat/pull/465) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-07-08&to=2026-07-10&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-07-08..2026-07-10&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-07-08..2026-07-10&type=Issues))

## 0.23.0alpha2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.0-alpha.1...d23734554226ae1115e46abfdd208b3bbb7ce500))

### Bugs fixed

- Remove all observers on `YChat.unobserve()` [#463](https://github.com/jupyterlab/jupyter-chat/pull/463) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Allow Jupyter Collaboration v5 alpha (Jupyter YDoc v4 support) [#462](https://github.com/jupyterlab/jupyter-chat/pull/462) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-07-07&to=2026-07-08&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-07-07..2026-07-08&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-07-07..2026-07-08&type=Issues))

## 0.23.0alpha1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.23.0-alpha.0...626252d1cf3ee167c4a621ee451a0980981f0cba))

### Bugs fixed

- Bump pycrdt ceiling to \<0.15.0 [#461](https://github.com/jupyterlab/jupyter-chat/pull/461) ([@dlqqq](https://github.com/dlqqq))

### Other merged PRs

- Bump js-yaml from 3.14.2 to 3.15.0 in the npm_and_yarn group across 1 directory [#460](https://github.com/jupyterlab/jupyter-chat/pull/460) ([@dlqqq](https://github.com/dlqqq))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-07-07&to=2026-07-07&type=c))

@dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-07-07..2026-07-07&type=Issues))

## 0.23.0alpha0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.22.1...e8e1a1e19d11317be4704768e38923f941e31b78))

### Enhancements made

- Improve the cell attachment opener [#450](https://github.com/jupyterlab/jupyter-chat/pull/450) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot), [@nakul-py](https://github.com/nakul-py))
- Add "New Chat" entry to the file browser context menu [#447](https://github.com/jupyterlab/jupyter-chat/pull/447) ([@vincentye38](https://github.com/vincentye38), [@brichet](https://github.com/brichet), [@claude](https://github.com/claude), [@krassowski](https://github.com/krassowski))
- Create the chat ID from frontend if not yet created [#439](https://github.com/jupyterlab/jupyter-chat/pull/439) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot), [@Zsailer](https://github.com/Zsailer))
- Unify chat message submit logic across input handlers [#419](https://github.com/jupyterlab/jupyter-chat/pull/419) ([@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet))
- Improve messages rendering [#403](https://github.com/jupyterlab/jupyter-chat/pull/403) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- [FIX] Message toolbar buttons overlaps with text. [#378](https://github.com/jupyterlab/jupyter-chat/pull/378) ([@nakul-py](https://github.com/nakul-py), [@andrii-i](https://github.com/andrii-i), [@brichet](https://github.com/brichet))

### Bugs fixed

- Fix circular import when importing jupyterlab_chat.ychat first [#457](https://github.com/jupyterlab/jupyter-chat/pull/457) ([@dlqqq](https://github.com/dlqqq), [@brichet](https://github.com/brichet))
- Ensure chat files autosave independently [#442](https://github.com/jupyterlab/jupyter-chat/pull/442) ([@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet))
- Do not dispose of the model when moving the widget from side to main [#423](https://github.com/jupyterlab/jupyter-chat/pull/423) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot))
- Fix chat sidepanel toolbar overflow behavior [#415](https://github.com/jupyterlab/jupyter-chat/pull/415) ([@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump @jupyterlab and @lumino dependencies [#453](https://github.com/jupyterlab/jupyter-chat/pull/453) ([@brichet](https://github.com/brichet), [@Zsailer](https://github.com/Zsailer))
- Compatibility to Jupyterlab 4.6.0 [#452](https://github.com/jupyterlab/jupyter-chat/pull/452) ([@brichet](https://github.com/brichet), [@krassowski](https://github.com/krassowski))
- Fix the UI tests on placeholder by improving the locator [#444](https://github.com/jupyterlab/jupyter-chat/pull/444) ([@brichet](https://github.com/brichet))
- Faster playwright setup on CI [#443](https://github.com/jupyterlab/jupyter-chat/pull/443) ([@brichet](https://github.com/brichet))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 3 updates [#448](https://github.com/jupyterlab/jupyter-chat/pull/448) ([@brichet](https://github.com/brichet))
- Bump shell-quote from 1.8.1 to 1.8.4 in the npm_and_yarn group across 1 directory [#446](https://github.com/jupyterlab/jupyter-chat/pull/446) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-06-05&to=2026-07-07&type=c))

@andrii-i ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2026-06-05..2026-07-07&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-06-05..2026-07-07&type=Issues)) | @claude ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aclaude+updated%3A2026-06-05..2026-07-07&type=Issues)) | @Copilot ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ACopilot+updated%3A2026-06-05..2026-07-07&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-06-05..2026-07-07&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-06-05..2026-07-07&type=Issues)) | @krassowski ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2026-06-05..2026-07-07&type=Issues)) | @MUFFANUJ ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AMUFFANUJ+updated%3A2026-06-05..2026-07-07&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-06-05..2026-07-07&type=Issues)) | @vincentye38 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Avincentye38+updated%3A2026-06-05..2026-07-07&type=Issues)) | @Zsailer ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AZsailer+updated%3A2026-06-05..2026-07-07&type=Issues))

## 0.22.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.22.0...0b113e5b4d530aa4dad8e04118c8e1621917f515))

### Bugs fixed

- add space around mentions in span [#441](https://github.com/jupyterlab/jupyter-chat/pull/441) ([@minrk](https://github.com/minrk), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Add tests on scripts/bump_version.py [#401](https://github.com/jupyterlab/jupyter-chat/pull/401) ([@brichet](https://github.com/brichet), [@Copilot](https://github.com/Copilot), [@jtpio](https://github.com/jtpio))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 3 updates [#438](https://github.com/jupyterlab/jupyter-chat/pull/438) ([@brichet](https://github.com/brichet))
- Bump systeminformation from 5.31.1 to 5.31.6 in /ui-tests in the npm_and_yarn group across 1 directory [#435](https://github.com/jupyterlab/jupyter-chat/pull/435) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-05-18&to=2026-06-05&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-05-18..2026-06-05&type=Issues)) | @Copilot ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ACopilot+updated%3A2026-05-18..2026-06-05&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-05-18..2026-06-05&type=Issues)) | @minrk ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aminrk+updated%3A2026-05-18..2026-06-05&type=Issues))

## 0.22.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.21.1...eca0dce217ba704c08511264dc389906a7ad460a))

### Enhancements made

- Add placeholder widget for empty chat files to provide customizable widgets. [#433](https://github.com/jupyterlab/jupyter-chat/pull/433) ([@bhavana-nair](https://github.com/bhavana-nair), [@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq))
- add error notification on failed cell drag drop [#417](https://github.com/jupyterlab/jupyter-chat/pull/417) ([@MUFFANUJ](https://github.com/MUFFANUJ), [@brichet](https://github.com/brichet))
- Restore send with selection [#416](https://github.com/jupyterlab/jupyter-chat/pull/416) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Add a placeholder widget in side panel [#409](https://github.com/jupyterlab/jupyter-chat/pull/409) ([@brichet](https://github.com/brichet), [@krassowski](https://github.com/krassowski))
- New chat default to untitled [#402](https://github.com/jupyterlab/jupyter-chat/pull/402) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Bugs fixed

- [Bug] Fix chat auto-scroll on new messages and streaming content [#434](https://github.com/jupyterlab/jupyter-chat/pull/434) ([@Zsailer](https://github.com/Zsailer), [@brichet](https://github.com/brichet))
- Fix chat input when it's an attachment [#405](https://github.com/jupyterlab/jupyter-chat/pull/405) ([@Yahiewi](https://github.com/Yahiewi), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Add log when building packages [#425](https://github.com/jupyterlab/jupyter-chat/pull/425) ([@brichet](https://github.com/brichet))
- Fix flaky tests by avoiding duplicate file names [#424](https://github.com/jupyterlab/jupyter-chat/pull/424) ([@brichet](https://github.com/brichet))
- Bump eslint to v9 and use @jupyter/eslint-plugin [#410](https://github.com/jupyterlab/jupyter-chat/pull/410) ([@brichet](https://github.com/brichet), [@krassowski](https://github.com/krassowski))
- Drop lerna dependency [#396](https://github.com/jupyterlab/jupyter-chat/pull/396) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Other merged PRs

- Bump the npm_and_yarn group across 1 directory with 2 updates [#429](https://github.com/jupyterlab/jupyter-chat/pull/429) ([@brichet](https://github.com/brichet))
- Bump @tootallnate/once from 2.0.0 to 2.0.1 in the npm_and_yarn group across 1 directory [#427](https://github.com/jupyterlab/jupyter-chat/pull/427) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 2 directories with 1 update [#414](https://github.com/jupyterlab/jupyter-chat/pull/414) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 1 directory with 2 updates [#400](https://github.com/jupyterlab/jupyter-chat/pull/400) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-04-03&to=2026-05-18&type=c))

@bhavana-nair ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abhavana-nair+updated%3A2026-04-03..2026-05-18&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-04-03..2026-05-18&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-04-03..2026-05-18&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-04-03..2026-05-18&type=Issues)) | @krassowski ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2026-04-03..2026-05-18&type=Issues)) | @MUFFANUJ ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AMUFFANUJ+updated%3A2026-04-03..2026-05-18&type=Issues)) | @Yahiewi ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AYahiewi+updated%3A2026-04-03..2026-05-18&type=Issues)) | @Zsailer ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AZsailer+updated%3A2026-04-03..2026-05-18&type=Issues))

## 0.21.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.21.0...29f5c676964f637df52d5f4e5535536e0f1617f0))

### Bugs fixed

- Rerender the message when mime model is updated [#397](https://github.com/jupyterlab/jupyter-chat/pull/397) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Maintenance and upkeep improvements

- Drop python 3.9, test build on 3.14 [#393](https://github.com/jupyterlab/jupyter-chat/pull/393) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 1 update [#395](https://github.com/jupyterlab/jupyter-chat/pull/395) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 2 directories with 1 update [#394](https://github.com/jupyterlab/jupyter-chat/pull/394) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-03-31&to=2026-04-03&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-03-31..2026-04-03&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-03-31..2026-04-03&type=Issues))

## 0.21.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.20.0...25ced8aabefbf8d1ac64c47df4f2d2fa4e045659))

### API and Breaking Changes

- Server side mime model [#386](https://github.com/jupyterlab/jupyter-chat/pull/386) ([@brichet](https://github.com/brichet), [@andrii-i](https://github.com/andrii-i))

### Enhancements made

- Emitting a signal from the chat model when a message is updated [#389](https://github.com/jupyterlab/jupyter-chat/pull/389) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Add mimetype field to INotebookAttachment [#383](https://github.com/jupyterlab/jupyter-chat/pull/383) ([@erkin98](https://github.com/erkin98), [@andrii-i](https://github.com/andrii-i), [@brichet](https://github.com/brichet))
- Add `openWithMessage` command to open chat with a pre-filled message [#381](https://github.com/jupyterlab/jupyter-chat/pull/381) ([@bhavana-nair](https://github.com/bhavana-nair), [@andrii-i](https://github.com/andrii-i), [@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio), [@nakul-py](https://github.com/nakul-py))
- Localize user facing strings [#380](https://github.com/jupyterlab/jupyter-chat/pull/380) ([@jtpio](https://github.com/jtpio), [@andrii-i](https://github.com/andrii-i), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump pycrdt minimum to 0.12.48 [#385](https://github.com/jupyterlab/jupyter-chat/pull/385) ([@erkin98](https://github.com/erkin98), [@brichet](https://github.com/brichet))
- Bump minimatch from 9.0.6 to 9.0.9 in /ui-tests in the npm_and_yarn group across 1 directory [#379](https://github.com/jupyterlab/jupyter-chat/pull/379) ([@brichet](https://github.com/brichet))

### Other merged PRs

- Bump the npm_and_yarn group across 2 directories with 1 update [#392](https://github.com/jupyterlab/jupyter-chat/pull/392) ([@brichet](https://github.com/brichet))
- Bump handlebars from 4.7.8 to 4.7.9 in the npm_and_yarn group across 1 directory [#391](https://github.com/jupyterlab/jupyter-chat/pull/391) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 1 directory with 2 updates [#390](https://github.com/jupyterlab/jupyter-chat/pull/390) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-03-02&to=2026-03-31&type=c))

@andrii-i ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2026-03-02..2026-03-31&type=Issues)) | @bhavana-nair ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abhavana-nair+updated%3A2026-03-02..2026-03-31&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-03-02..2026-03-31&type=Issues)) | @erkin98 ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aerkin98+updated%3A2026-03-02..2026-03-31&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-03-02..2026-03-31&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-03-02..2026-03-31&type=Issues))

## 0.20.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/v0.19.0...8c6c97218751fb8a026729f94bbc4e3aab6a0e89))

### Enhancements made

- Add `IMessagePreambleRegistry` extension point and `IMessageMetadata` interface [#363](https://github.com/jupyterlab/jupyter-chat/pull/363) ([@andrii-i](https://github.com/andrii-i), [@SylvainCorlay](https://github.com/SylvainCorlay), [@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq), [@jtpio](https://github.com/jtpio))
- Render mime bundle [#349](https://github.com/jupyterlab/jupyter-chat/pull/349) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio), [@nakul-py](https://github.com/nakul-py))
- Refactor mutichat [#343](https://github.com/jupyterlab/jupyter-chat/pull/343) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio), [@nakul-py](https://github.com/nakul-py))

### Bugs fixed

- Small fixes to follow up PRs [#377](https://github.com/jupyterlab/jupyter-chat/pull/377) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio), [@nakul-py](https://github.com/nakul-py))
- Fix the attachment component [#376](https://github.com/jupyterlab/jupyter-chat/pull/376) ([@brichet](https://github.com/brichet), [@andrii-i](https://github.com/andrii-i), [@jtpio](https://github.com/jtpio))
- Clear input immediately after sending message [#365](https://github.com/jupyterlab/jupyter-chat/pull/365) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))
- Improve DOM message management [#362](https://github.com/jupyterlab/jupyter-chat/pull/362) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Fix flickering 'mark as read' button on update [#360](https://github.com/jupyterlab/jupyter-chat/pull/360) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Dark mode: use black color for text in buttons [#359](https://github.com/jupyterlab/jupyter-chat/pull/359) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Capital Tooltip [#357](https://github.com/jupyterlab/jupyter-chat/pull/357) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))
- Prevent Attachment updating when cancelling edition [#356](https://github.com/jupyterlab/jupyter-chat/pull/356) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump the npm_and_yarn group across 1 directory with 2 updates [#369](https://github.com/jupyterlab/jupyter-chat/pull/369) ([@brichet](https://github.com/brichet))
- Add a CI to set the author of the PR at opening [#358](https://github.com/jupyterlab/jupyter-chat/pull/358) ([@brichet](https://github.com/brichet))
- Use more util functions in UI tests [#355](https://github.com/jupyterlab/jupyter-chat/pull/355) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))
- Adding UI-tests on drag and drop attachments [#352](https://github.com/jupyterlab/jupyter-chat/pull/352) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-02-10&to=2026-03-02&type=c))

@andrii-i ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2026-02-10..2026-03-02&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-02-10..2026-03-02&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-02-10..2026-03-02&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-02-10..2026-03-02&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-02-10..2026-03-02&type=Issues)) | @SylvainCorlay ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ASylvainCorlay+updated%3A2026-02-10..2026-03-02&type=Issues))

## 0.20.0alpha3

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.20.0-alpha.2...43a9bfedcfdf6c4560250555f2ed4dea0509c868))

### Enhancements made

- Refactor mutichat [#343](https://github.com/jupyterlab/jupyter-chat/pull/343) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio), [@nakul-py](https://github.com/nakul-py))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-02-23&to=2026-02-25&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-02-23..2026-02-25&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-02-23..2026-02-25&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-02-23..2026-02-25&type=Issues))

## 0.20.0alpha2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.20.0-alpha.1...889927d4870fa9f1eb789f397c2c8597d7b3779d))

### Enhancements made

- Add `IMessagePreambleRegistry` extension point and `IMessageMetadata` interface [#363](https://github.com/jupyterlab/jupyter-chat/pull/363) ([@andrii-i](https://github.com/andrii-i), [@SylvainCorlay](https://github.com/SylvainCorlay), [@brichet](https://github.com/brichet), [@dlqqq](https://github.com/dlqqq), [@jtpio](https://github.com/jtpio))

### Bugs fixed

- Clear input immediately after sending message [#365](https://github.com/jupyterlab/jupyter-chat/pull/365) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump the npm_and_yarn group across 1 directory with 2 updates [#369](https://github.com/jupyterlab/jupyter-chat/pull/369) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-02-18&to=2026-02-23&type=c))

@andrii-i ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2026-02-18..2026-02-23&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-02-18..2026-02-23&type=Issues)) | @dlqqq ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2026-02-18..2026-02-23&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-02-18..2026-02-23&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-02-18..2026-02-23&type=Issues)) | @SylvainCorlay ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3ASylvainCorlay+updated%3A2026-02-18..2026-02-23&type=Issues))

## 0.20.0alpha1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.20.0-alpha.0...d367c9bd975c57c29b50b81071ae3e170c09cad4))

### Bugs fixed

- Improve DOM message management [#362](https://github.com/jupyterlab/jupyter-chat/pull/362) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Fix flickering 'mark as read' button on update [#360](https://github.com/jupyterlab/jupyter-chat/pull/360) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Prevent Attachment updating when cancelling edition [#356](https://github.com/jupyterlab/jupyter-chat/pull/356) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-02-13&to=2026-02-18&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-02-13..2026-02-18&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-02-13..2026-02-18&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-02-13..2026-02-18&type=Issues))

## 0.20.0alpha0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.19.0...42d5360aa3993ece11ab4cac88ce3ee571ac0e66))

### Enhancements made

- Render mime bundle [#349](https://github.com/jupyterlab/jupyter-chat/pull/349) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio), [@nakul-py](https://github.com/nakul-py))

### Bugs fixed

- Dark mode: use black color for text in buttons [#359](https://github.com/jupyterlab/jupyter-chat/pull/359) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Capital Tooltip [#357](https://github.com/jupyterlab/jupyter-chat/pull/357) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Add a CI to set the author of the PR at opening [#358](https://github.com/jupyterlab/jupyter-chat/pull/358) ([@brichet](https://github.com/brichet))
- Use more util functions in UI tests [#355](https://github.com/jupyterlab/jupyter-chat/pull/355) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))
- Adding UI-tests on drag and drop attachments [#352](https://github.com/jupyterlab/jupyter-chat/pull/352) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-02-10&to=2026-02-13&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-02-10..2026-02-13&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-02-10..2026-02-13&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-02-10..2026-02-13&type=Issues))

## 0.19.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.19.0-alpha.3...2dc5de2948dde91f66ef3b8495925bfa1eefec00))

### Enhancements made

- Restore the message edition UI [#338](https://github.com/jupyterlab/jupyter-chat/pull/338) ([@brichet](https://github.com/brichet), [@ellisonbg](https://github.com/ellisonbg))
- Lift the typing indicator out of the input component [#304](https://github.com/jupyterlab/jupyter-chat/pull/304) ([@brichet](https://github.com/brichet), [@ellisonbg](https://github.com/ellisonbg))
- Message as ymap in shared document [#299](https://github.com/jupyterlab/jupyter-chat/pull/299) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Prevent default drop behavior only if necessary [#347](https://github.com/jupyterlab/jupyter-chat/pull/347) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))
- Open the chat when creating it from the menu [#346](https://github.com/jupyterlab/jupyter-chat/pull/346) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Maintenance and upkeep improvements

- Remove use of deprecated pkg_resources [#353](https://github.com/jupyterlab/jupyter-chat/pull/353) ([@brichet](https://github.com/brichet))
- Bump webpack from 5.94.0 to 5.105.0 in the npm_and_yarn group across 1 directory [#350](https://github.com/jupyterlab/jupyter-chat/pull/350) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 2 directories with 1 update [#342](https://github.com/jupyterlab/jupyter-chat/pull/342) ([@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 2 directories with 1 update [#341](https://github.com/jupyterlab/jupyter-chat/pull/341) ([@brichet](https://github.com/brichet))

### Documentation improvements

- Update documentation after #299 [#354](https://github.com/jupyterlab/jupyter-chat/pull/354) ([@brichet](https://github.com/brichet))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/use/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2026-01-14&to=2026-02-10&type=c))

@brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2026-01-14..2026-02-10&type=Issues)) | @ellisonbg ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aellisonbg+updated%3A2026-01-14..2026-02-10&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2026-01-14..2026-02-10&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2026-01-14..2026-02-10&type=Issues))

> [!WARNING]
> This release includes some API/types changes in the frontend, due to #299.
> The former interface `IChatMessage` has been replaced by the type `IMessageContent`.
> The messages available in the frontend are interfaced by `IMessage`, extending `IMessageContent` with an additional signal emitting when the content is updated.

## 0.19.0alpha3

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.19.0-alpha.2...70178e036bae74637837f6bdb866858d1dd4dee4))

### Enhancements made

- Shrink name of the chat if too big [#332](https://github.com/jupyterlab/jupyter-chat/pull/332) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))
- Making files dragable and dropable from TabBar. [#324](https://github.com/jupyterlab/jupyter-chat/pull/324) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))
- Add mention detection to update_message [#302](https://github.com/jupyterlab/jupyter-chat/pull/302) ([@Abigayle-Mercer](https://github.com/Abigayle-Mercer), [@Zsailer](https://github.com/Zsailer), [@abmercer](https://github.com/abmercer), [@brichet](https://github.com/brichet))

### Bugs fixed

- Fixing Attachment opening in input bug [#334](https://github.com/jupyterlab/jupyter-chat/pull/334) ([@nakul-py](https://github.com/nakul-py), [@brichet](https://github.com/brichet))
- Fix the send button tooltip [#326](https://github.com/jupyterlab/jupyter-chat/pull/326) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio), [@nakul-py](https://github.com/nakul-py))

### Maintenance and upkeep improvements

- Update snapshots bot checkout and permission check [#340](https://github.com/jupyterlab/jupyter-chat/pull/340) ([@martinRenou](https://github.com/martinRenou), [@brichet](https://github.com/brichet))
- Bump the npm_and_yarn group across 1 directory with 2 updates [#339](https://github.com/jupyterlab/jupyter-chat/pull/339) ([@brichet](https://github.com/brichet))
- Bump systeminformation from 5.23.14 to 5.27.14 in /ui-tests in the npm_and_yarn group across 1 directory [#335](https://github.com/jupyterlab/jupyter-chat/pull/335) ([@brichet](https://github.com/brichet))
- Improve MUI theme usage [#330](https://github.com/jupyterlab/jupyter-chat/pull/330) ([@brichet](https://github.com/brichet), [@jtpio](https://github.com/jtpio))

### Contributors to this release

The following people contributed discussions, new ideas, code and documentation contributions, and review.
See [our definition of contributors](https://github-activity.readthedocs.io/en/latest/#how-does-this-tool-define-contributions-in-the-reports).

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-12-09&to=2026-01-14&type=c))

@Abigayle-Mercer ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AAbigayle-Mercer+updated%3A2025-12-09..2026-01-14&type=Issues)) | @abmercer ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aabmercer+updated%3A2025-12-09..2026-01-14&type=Issues)) | @brichet ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-12-09..2026-01-14&type=Issues)) | @jtpio ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2025-12-09..2026-01-14&type=Issues)) | @martinRenou ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AmartinRenou+updated%3A2025-12-09..2026-01-14&type=Issues)) | @nakul-py ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2025-12-09..2026-01-14&type=Issues)) | @Zsailer ([activity](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3AZsailer+updated%3A2025-12-09..2026-01-14&type=Issues))

## 0.19.0alpha2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.19.0-alpha.1...6981efcd43856a955ff258ab95918a2b135bd256))

### Enhancements made

- Hide command name from drop-down [#327](https://github.com/jupyterlab/jupyter-chat/pull/327) ([@nakul-py](https://github.com/nakul-py))
- Restore time for current user's messages, and allow showing deleted messages [#325](https://github.com/jupyterlab/jupyter-chat/pull/325) ([@brichet](https://github.com/brichet))
- Use the `TooltippedIconButton` in toolbars [#319](https://github.com/jupyterlab/jupyter-chat/pull/319) ([@brichet](https://github.com/brichet))
- Chat tracker token [#307](https://github.com/jupyterlab/jupyter-chat/pull/307) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix chat input field not scrolling when input is too long [#314](https://github.com/jupyterlab/jupyter-chat/pull/314) ([@ivandezra](https://github.com/ivandezra))

### Maintenance and upkeep improvements

- Bump glob from 10.4.5 to 10.5.0 in /ui-tests in the npm_and_yarn group across 1 directory [#321](https://github.com/jupyterlab/jupyter-chat/pull/321) ([@dependabot](https://github.com/dependabot))
- Bump glob from 10.3.12 to 10.4.5 in /ui-tests in the npm_and_yarn group across 1 directory [#316](https://github.com/jupyterlab/jupyter-chat/pull/316) ([@dependabot](https://github.com/dependabot))
- Bump js-yaml from 3.14.1 to 3.14.2 in the npm_and_yarn group across 1 directory [#312](https://github.com/jupyterlab/jupyter-chat/pull/312) ([@dependabot](https://github.com/dependabot))
- React context [#281](https://github.com/jupyterlab/jupyter-chat/pull/281) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-11-15&to=2025-12-09&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-11-15..2025-12-09&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2025-11-15..2025-12-09&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-11-15..2025-12-09&type=Issues) | [@ivandezra](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aivandezra+updated%3A2025-11-15..2025-12-09&type=Issues) | [@jtpio](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2025-11-15..2025-12-09&type=Issues) | [@nakul-py](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2025-11-15..2025-12-09&type=Issues)

## 0.19.0alpha1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.19.0-alpha.0...c0676b189b1b8112f1d5db24978096e9aeafdbdc))

### Bugs fixed

- Fix the active cell manager when closing all notebooks [#311](https://github.com/jupyterlab/jupyter-chat/pull/311) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Export of mui-extra module [#313](https://github.com/jupyterlab/jupyter-chat/pull/313) ([@brichet](https://github.com/brichet))
- Bump vega-expression from 5.1.0 to 5.1.2 in /ui-tests in the npm_and_yarn group across 1 directory [#310](https://github.com/jupyterlab/jupyter-chat/pull/310) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-11-01&to=2025-11-15&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-11-01..2025-11-15&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2025-11-01..2025-11-15&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-11-01..2025-11-15&type=Issues)

## 0.19.0alpha0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.18.2...d5a8ef8f244676a72058588965e221cccb18914d))

### Enhancements made

- UX Improvements for Jupyter Chat Interface [#298](https://github.com/jupyterlab/jupyter-chat/pull/298) ([@ellisonbg](https://github.com/ellisonbg))

### Bugs fixed

- Add support for drag and drop while editing message. [#282](https://github.com/jupyterlab/jupyter-chat/pull/282) ([@nakul-py](https://github.com/nakul-py))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-10-10&to=2025-11-01&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-10-10..2025-11-01&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2025-10-10..2025-11-01&type=Issues) | [@ellisonbg](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aellisonbg+updated%3A2025-10-10..2025-11-01&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-10-10..2025-11-01&type=Issues) | [@nakul-py](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2025-10-10..2025-11-01&type=Issues)

## 0.18.2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.18.1...b77c7147ae47102a7b9e92a1a144a9171a811723))

### Bugs fixed

- Multichat: wait for the chat to be opened in main before disposing of the widget [#287](https://github.com/jupyterlab/jupyter-chat/pull/287) ([@brichet](https://github.com/brichet))
- Refactor `buildChatSidebar` to use `ChatWidget` class. [#285](https://github.com/jupyterlab/jupyter-chat/pull/285) ([@nakul-py](https://github.com/nakul-py))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-09-26&to=2025-10-10&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-09-26..2025-10-10&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-09-26..2025-10-10&type=Issues) | [@nakul-py](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2025-09-26..2025-10-10&type=Issues)

## 0.18.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.18.0...6db821627f81a304e3a08daa0bded3f20df07648))

### Bugs fixed

- Fix the main input height [#284](https://github.com/jupyterlab/jupyter-chat/pull/284) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-09-25&to=2025-09-26&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-09-25..2025-09-26&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-09-25..2025-09-26&type=Issues)

## 0.18.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.17.0...e99b0b174f290a369e61e42b074949bb497d089e))

### Enhancements made

- Move the input toolbar below the input prompt [#278](https://github.com/jupyterlab/jupyter-chat/pull/278) ([@brichet](https://github.com/brichet))
- Multichatpanel followup [#275](https://github.com/jupyterlab/jupyter-chat/pull/275) ([@brichet](https://github.com/brichet))
- Adding multi chats panel in `@jupyter/chat` package [#262](https://github.com/jupyterlab/jupyter-chat/pull/262) ([@nakul-py](https://github.com/nakul-py))

### Bugs fixed

- Fix chat focus behavior to allow copy/paste from messages [#268](https://github.com/jupyterlab/jupyter-chat/pull/268) ([@nakul-py](https://github.com/nakul-py))

### Maintenance and upkeep improvements

- Ignore `www.npmjs.com` links [#280](https://github.com/jupyterlab/jupyter-chat/pull/280) ([@jtpio](https://github.com/jtpio))
- Update Materiel UI v7 [#277](https://github.com/jupyterlab/jupyter-chat/pull/277) ([@brichet](https://github.com/brichet))
- Require Python 3.9, test on 3.10 - 3.13 [#274](https://github.com/jupyterlab/jupyter-chat/pull/274) ([@jtpio](https://github.com/jtpio))

### API and Breaking Changes

- Update Materiel UI v7 [#277](https://github.com/jupyterlab/jupyter-chat/pull/277) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-07-29&to=2025-09-25&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-07-29..2025-09-25&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-07-29..2025-09-25&type=Issues) | [@jtpio](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2025-07-29..2025-09-25&type=Issues) | [@nakul-py](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Anakul-py+updated%3A2025-07-29..2025-09-25&type=Issues)

## 0.17.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.16.0...8a7005fbf7f03d0664611eca667aad2ed5da15ab))

### Enhancements made

- Log warning instead of showing error dialog when chat file path not found during startup restoration [#259](https://github.com/jupyterlab/jupyter-chat/pull/259) ([@andrii-i](https://github.com/andrii-i))
- Return docmanager widget from createChat/openChat commands to ensure launcher disposal [#258](https://github.com/jupyterlab/jupyter-chat/pull/258) ([@andrii-i](https://github.com/andrii-i))

### Bugs fixed

- Improve file event handling in side panel [#260](https://github.com/jupyterlab/jupyter-chat/pull/260) ([@brichet](https://github.com/brichet))
- Filters current user from @mention display list [#250](https://github.com/jupyterlab/jupyter-chat/pull/250) ([@3coins](https://github.com/3coins))

### Maintenance and upkeep improvements

- Bump form-data from 4.0.0 to 4.0.4 in the npm_and_yarn group across 1 directory [#255](https://github.com/jupyterlab/jupyter-chat/pull/255) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-07-07&to=2025-07-29&type=c))

[@3coins](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3A3coins+updated%3A2025-07-07..2025-07-29&type=Issues) | [@andrii-i](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2025-07-07..2025-07-29&type=Issues) | [@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-07-07..2025-07-29&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2025-07-07..2025-07-29&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-07-07..2025-07-29&type=Issues)

## 0.16.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.15.0...2b54aa4e427caa9a1b96ff0fdc4b713df2c173ae))

### Enhancements made

- Create chat message attachments via drag-and-drop from files, notebook cells [#248](https://github.com/jupyterlab/jupyter-chat/pull/248) ([@andrii-i](https://github.com/andrii-i))
- Update attachments API to support cells & selection ranges [#247](https://github.com/jupyterlab/jupyter-chat/pull/247) ([@dlqqq](https://github.com/dlqqq))

### Maintenance and upkeep improvements

- Make `user.mention_name` optional in frontend [#246](https://github.com/jupyterlab/jupyter-chat/pull/246) ([@dlqqq](https://github.com/dlqqq))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-06-25&to=2025-07-07&type=c))

[@andrii-i](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2025-06-25..2025-07-07&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2025-06-25..2025-07-07&type=Issues) | [@ellisonbg](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aellisonbg+updated%3A2025-06-25..2025-07-07&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-06-25..2025-07-07&type=Issues)

## 0.15.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.14.0...ce0e13d21f1989c17d699f85fd3e38f004b8f02e))

### Enhancements made

- Side panel spinner [#240](https://github.com/jupyterlab/jupyter-chat/pull/240) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix v0.14.0 bugs [#242](https://github.com/jupyterlab/jupyter-chat/pull/242) ([@dlqqq](https://github.com/dlqqq))
- Create new chat files in filebrowser's current directory when creating from launcher [#238](https://github.com/jupyterlab/jupyter-chat/pull/238) ([@andrii-i](https://github.com/andrii-i))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-06-23&to=2025-06-25&type=c))

[@andrii-i](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2025-06-23..2025-06-25&type=Issues) | [@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-06-23..2025-06-25&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2025-06-23..2025-06-25&type=Issues) | [@ellisonbg](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aellisonbg+updated%3A2025-06-23..2025-06-25&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-06-23..2025-06-25&type=Issues)

## 0.14.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.13.0...23a5c18036a34420a1ee94dd3b3e6dc19d11ae0a))

### Enhancements made

- Allow users to be mentioned via Python API [#235](https://github.com/jupyterlab/jupyter-chat/pull/235) ([@dlqqq](https://github.com/dlqqq))
- Typing notification improvements [#232](https://github.com/jupyterlab/jupyter-chat/pull/232) ([@jtpio](https://github.com/jtpio))
- Run chat commands on message submission [#231](https://github.com/jupyterlab/jupyter-chat/pull/231) ([@dlqqq](https://github.com/dlqqq))

### Bugs fixed

- Code highlight in message [#226](https://github.com/jupyterlab/jupyter-chat/pull/226) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Fix the Binder environment [#233](https://github.com/jupyterlab/jupyter-chat/pull/233) ([@jtpio](https://github.com/jtpio))
- Bump brace-expansion from 2.0.1 to 2.0.2 in /ui-tests in the npm_and_yarn group across 1 directory [#229](https://github.com/jupyterlab/jupyter-chat/pull/229) ([@dependabot](https://github.com/dependabot))
- Jupyter chat package reorganization [#225](https://github.com/jupyterlab/jupyter-chat/pull/225) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-06-11&to=2025-06-23&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-06-11..2025-06-23&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2025-06-11..2025-06-23&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2025-06-11..2025-06-23&type=Issues) | [@ellisonbg](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aellisonbg+updated%3A2025-06-11..2025-06-23&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-06-11..2025-06-23&type=Issues) | [@jtpio](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2025-06-11..2025-06-23&type=Issues)

## 0.13.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.12.0...2b688d7ef2914f78150c9c5e227d44b81ff26231))

### Enhancements made

- Upgrade to Jupyter Collaboration 4 [#227](https://github.com/jupyterlab/jupyter-chat/pull/227) ([@dlqqq](https://github.com/dlqqq))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-06-03&to=2025-06-11&type=c))

[@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2025-06-03..2025-06-11&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-06-03..2025-06-11&type=Issues)

## 0.12.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.11.0...2867f2edc63cfdad16c81d91c00074d0911726ff))

### Enhancements made

- Add a welcome message [#221](https://github.com/jupyterlab/jupyter-chat/pull/221) ([@brichet](https://github.com/brichet))
- Display user writing notification when editing a message [#208](https://github.com/jupyterlab/jupyter-chat/pull/208) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix scrollbar in empty chat [#223](https://github.com/jupyterlab/jupyter-chat/pull/223) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-04-28&to=2025-06-03&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-04-28..2025-06-03&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-04-28..2025-06-03&type=Issues)

## 0.11.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.10.1...1a3d91843e9ae70147b0d92158126002068661b6))

### Enhancements made

- Allow Users to delete messages if sender is a bot, add optional `bot` bool to user models [#214](https://github.com/jupyterlab/jupyter-chat/pull/214) ([@andrii-i](https://github.com/andrii-i))
- Add a message footer registry, to allow extensions to provides their footers [#210](https://github.com/jupyterlab/jupyter-chat/pull/210) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-04-17&to=2025-04-28&type=c))

[@andrii-i](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Aandrii-i+updated%3A2025-04-17..2025-04-28&type=Issues) | [@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-04-17..2025-04-28&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-04-17..2025-04-28&type=Issues)

## 0.10.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.10.0...171ebfaef4e88a2e3e0ccef6016500119f4a2155))

### Bugs fixed

- Fix case-sensitivity in user mention commands [#211](https://github.com/jupyterlab/jupyter-chat/pull/211) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-04-11&to=2025-04-17&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-04-11..2025-04-17&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-04-11..2025-04-17&type=Issues)

## 0.10.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.9.0...c713dba7549b8ea829621b02e3cb838bfefb5fbb))

### Enhancements made

- Mention users in messages (using @) [#190](https://github.com/jupyterlab/jupyter-chat/pull/190) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix the toolbar registry for main area chat [#206](https://github.com/jupyterlab/jupyter-chat/pull/206) ([@brichet](https://github.com/brichet))
- Fix the attachments on message edition and on python Message model [#200](https://github.com/jupyterlab/jupyter-chat/pull/200) ([@brichet](https://github.com/brichet))
- Fix duplication after message edition [#194](https://github.com/jupyterlab/jupyter-chat/pull/194) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Fix \_version.py file version bump [#207](https://github.com/jupyterlab/jupyter-chat/pull/207) ([@brichet](https://github.com/brichet))
- Fix the wrong version of python package [#205](https://github.com/jupyterlab/jupyter-chat/pull/205) ([@brichet](https://github.com/brichet))
- Abstract ChatModel class [#197](https://github.com/jupyterlab/jupyter-chat/pull/197) ([@brichet](https://github.com/brichet))
- Move jupyterlab-chat-extension to packages directory [#196](https://github.com/jupyterlab/jupyter-chat/pull/196) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-03-31&to=2025-04-11&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-03-31..2025-04-11&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2025-03-31..2025-04-11&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-03-31..2025-04-11&type=Issues)

## 0.9.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.8.1...e182c03aa81119250818bf78da9d932a74f9cef4))

### Enhancements made

- Input toolbar registry [#198](https://github.com/jupyterlab/jupyter-chat/pull/198) ([@brichet](https://github.com/brichet))
- Add a clearMessages() method in ChatModel [#195](https://github.com/jupyterlab/jupyter-chat/pull/195) ([@brichet](https://github.com/brichet))
- Disable the copy button in insecure contexts [#192](https://github.com/jupyterlab/jupyter-chat/pull/192) ([@keerthi-swarna](https://github.com/keerthi-swarna))

### Bugs fixed

- Fix the trailing hyphen in completion without description [#191](https://github.com/jupyterlab/jupyter-chat/pull/191) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump vega from 5.28.0 to 5.33.0 in /ui-tests in the npm_and_yarn group across 1 directory [#199](https://github.com/jupyterlab/jupyter-chat/pull/199) ([@dependabot](https://github.com/dependabot))
- Bump the npm_and_yarn group across 1 directory with 2 updates [#193](https://github.com/jupyterlab/jupyter-chat/pull/193) ([@dependabot](https://github.com/dependabot))
- Bump axios from 1.7.4 to 1.8.2 in the npm_and_yarn group across 1 directory [#189](https://github.com/jupyterlab/jupyter-chat/pull/189) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-03-11&to=2025-03-28&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-03-11..2025-03-28&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2025-03-11..2025-03-28&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2025-03-11..2025-03-28&type=Issues) | [@keerthi-swarna](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akeerthi-swarna+updated%3A2025-03-11..2025-03-28&type=Issues)

## 0.8.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.8.0...d7b867a567b179a3c5c449a2e59bdbe01071aa43))

### Bugs fixed

- Move the CSS rules of chat commands in @jupyter/chat [#188](https://github.com/jupyterlab/jupyter-chat/pull/188) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2025-03-03&to=2025-03-11&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2025-03-03..2025-03-11&type=Issues)

## 0.8.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.7.1...9a4aebf3df7f29640ddbe5dcf4b66f3fc3e63625))

### Enhancements made

- Add icons & descriptions to chat commands menu [#185](https://github.com/jupyterlab/jupyter-chat/pull/185) ([@keerthi-swarna](https://github.com/keerthi-swarna))
- Add new `InputModel` class for managing input state [#171](https://github.com/jupyterlab/jupyter-chat/pull/171) ([@brichet](https://github.com/brichet))
- Define a new framework for chat commands [#161](https://github.com/jupyterlab/jupyter-chat/pull/161) ([@dlqqq](https://github.com/dlqqq))
- Implement message attachments [#148](https://github.com/jupyterlab/jupyter-chat/pull/148) ([@brichet](https://github.com/brichet))
- Adds side panel widgets to the tracker [#146](https://github.com/jupyterlab/jupyter-chat/pull/146) ([@brichet](https://github.com/brichet))
- Move the Chat card in the 'Other' section of the launcher [#141](https://github.com/jupyterlab/jupyter-chat/pull/141) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix disabled code toolbar buttons [#160](https://github.com/jupyterlab/jupyter-chat/pull/160) ([@brichet](https://github.com/brichet))
- Allow use of up and down arrow in chat input [#158](https://github.com/jupyterlab/jupyter-chat/pull/158) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Remove old autocomplete registry [#187](https://github.com/jupyterlab/jupyter-chat/pull/187) ([@brichet](https://github.com/brichet))
- Update eslint rules to avoid importing MUI icons [#159](https://github.com/jupyterlab/jupyter-chat/pull/159) ([@brichet](https://github.com/brichet))
- Update to `actions/upload-artifact@v4` and `actions/download-artifact@v4` [#152](https://github.com/jupyterlab/jupyter-chat/pull/152) ([@jtpio](https://github.com/jtpio))
- Add `Untitled*.ipynb` and `*.chat` to the `.gitignore` [#151](https://github.com/jupyterlab/jupyter-chat/pull/151) ([@jtpio](https://github.com/jtpio))
- Improve the test execution [#150](https://github.com/jupyterlab/jupyter-chat/pull/150) ([@brichet](https://github.com/brichet))
- Lint the whole project instead of individual packages [#142](https://github.com/jupyterlab/jupyter-chat/pull/142) ([@brichet](https://github.com/brichet))

### Documentation improvements

- Lite deployment in doc [#162](https://github.com/jupyterlab/jupyter-chat/pull/162) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-12-25&to=2025-03-03&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-12-25..2025-03-03&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2024-12-25..2025-03-03&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-12-25..2025-03-03&type=Issues) | [@jtpio](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2024-12-25..2025-03-03&type=Issues) | [@keerthi-swarna](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akeerthi-swarna+updated%3A2024-12-25..2025-03-03&type=Issues)

## 0.7.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.7.0...b9373cfc7304a3fd3f8cccfe0d74782120b2ec76))

### Bugs fixed

- Fix support for Python 3.9 [#136](https://github.com/jupyterlab/jupyter-chat/pull/136) ([@dlqqq](https://github.com/dlqqq))

### Maintenance and upkeep improvements

- Bump systeminformation from 5.22.7 to 5.23.14 in /ui-tests in the npm_and_yarn group across 1 directory [#133](https://github.com/jupyterlab/jupyter-chat/pull/133) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-12-20&to=2024-12-24&type=c))

[@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2024-12-20..2024-12-24&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2024-12-20..2024-12-24&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-12-20..2024-12-24&type=Issues)

## 0.7.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.6.2...9d524d6b7f23d43ac7c0b21a26d1b94d37e98685))

### Enhancements made

- Remove need for message index in YChat API methods [#125](https://github.com/jupyterlab/jupyter-chat/pull/125) ([@brichet](https://github.com/brichet))
- Compatibility with notebook [#112](https://github.com/jupyterlab/jupyter-chat/pull/112) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix math rendering using Latex delimiters [#129](https://github.com/jupyterlab/jupyter-chat/pull/129) ([@brichet](https://github.com/brichet))
- Prevent sending empty message [#126](https://github.com/jupyterlab/jupyter-chat/pull/126) ([@brichet](https://github.com/brichet))
- Improve (and fix) unread messages and navigation [#123](https://github.com/jupyterlab/jupyter-chat/pull/123) ([@brichet](https://github.com/brichet))
- Fix rendering of code blocks in JupyterLab>= 4.3.0 [#111](https://github.com/jupyterlab/jupyter-chat/pull/111) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Export components from @jupyter/chat [#132](https://github.com/jupyterlab/jupyter-chat/pull/132) ([@brichet](https://github.com/brichet))
- Add the video of failing tests in playwright report [#127](https://github.com/jupyterlab/jupyter-chat/pull/127) ([@brichet](https://github.com/brichet))
- Bump nanoid from 3.3.7 to 3.3.8 in /ui-tests in the npm_and_yarn group across 1 directory [#124](https://github.com/jupyterlab/jupyter-chat/pull/124) ([@dependabot](https://github.com/dependabot))
- Bump nanoid from 3.3.7 to 3.3.8 in the npm_and_yarn group across 1 directory [#122](https://github.com/jupyterlab/jupyter-chat/pull/122) ([@dependabot](https://github.com/dependabot))
- Use dataclass models in YChat [#119](https://github.com/jupyterlab/jupyter-chat/pull/119) ([@brichet](https://github.com/brichet))
- Rename server config file after renaming the extension [#108](https://github.com/jupyterlab/jupyter-chat/pull/108) ([@brichet](https://github.com/brichet))
- Upgrade to Jupyter Collaboration 3 [#94](https://github.com/jupyterlab/jupyter-chat/pull/94) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-11-25&to=2024-12-20&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-11-25..2024-12-20&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2024-11-25..2024-12-20&type=Issues) | [@dlqqq](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adlqqq+updated%3A2024-11-25..2024-12-20&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-11-25..2024-12-20&type=Issues)

## 0.6.2

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.6.1...7248d2d7c4b6eaffeb4033a8776b36ede7ebf23f))

### Maintenance and upkeep improvements

- Fix typing for python 3.9 [#107](https://github.com/jupyterlab/jupyter-chat/pull/107) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-11-25&to=2024-11-25&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-11-25..2024-11-25&type=Issues)

## 0.6.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/v0.6.0...2961450cd8a877a6390314bf60b66b21436c3e19))

### Maintenance and upkeep improvements

- Typing [#106](https://github.com/jupyterlab/jupyter-chat/pull/106) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-11-22&to=2024-11-25&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-11-22..2024-11-25&type=Issues)

## 0.6.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.5.0...7017ee16130fb28189fa699869e93fa9e59fd2a9))

> [!IMPORTANT]
>
> - The extension based on collaborative documents has been renamed `jupyterlab-chat`.
>   The PyPI package is now https://pypi.org/project/jupyterlab-chat/
>   The npmjs packages are now:
>
>   - https://www.npmjs.com/package/jupyterlab-chat
>   - https://www.npmjs.com/package/jupyterlab-chat-extension
>
> - The websocket chat extension has been removed from this repository.
>   The repo for this extension is now https://github.com/brichet/jupyterlab-ws-chat

### Enhancements made

- Improve padding around code toolbar buttons [#96](https://github.com/jupyterlab/jupyter-chat/pull/96) ([@brichet](https://github.com/brichet))
- Chats directory config [#91](https://github.com/jupyterlab/jupyter-chat/pull/91) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Revert 'Allow `$` to literally denote quantities of USD in chat' (#95) [#99](https://github.com/jupyterlab/jupyter-chat/pull/99) ([@brichet](https://github.com/brichet))
- Allow `$` to literally denote quantities of USD in chat [#95](https://github.com/jupyterlab/jupyter-chat/pull/95) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Bump cross-spawn from 6.0.5 to 6.0.6 in the npm_and_yarn group across 1 directory [#103](https://github.com/jupyterlab/jupyter-chat/pull/103) ([@dependabot](https://github.com/dependabot))
- Rename the extension to jupyterlab-chat [#102](https://github.com/jupyterlab/jupyter-chat/pull/102) ([@brichet](https://github.com/brichet))
- Bump cross-spawn from 7.0.3 to 7.0.6 in /python/jupyterlab-collaborative-chat/ui-tests in the npm_and_yarn group across 1 directory [#101](https://github.com/jupyterlab/jupyter-chat/pull/101) ([@dependabot](https://github.com/dependabot))
- Remove websocket chat extension [#100](https://github.com/jupyterlab/jupyter-chat/pull/100) ([@brichet](https://github.com/brichet))
- Fix the ui tests for jupyterlab 4.3 [#97](https://github.com/jupyterlab/jupyter-chat/pull/97) ([@brichet](https://github.com/brichet))

### Documentation improvements

- Update README.md [#104](https://github.com/jupyterlab/jupyter-chat/pull/104) ([@brichet](https://github.com/brichet))
- Add notes about current development status and breaking changes [#93](https://github.com/jupyterlab/jupyter-chat/pull/93) ([@brichet](https://github.com/brichet))

### Other merged PRs

- Remove leftover in ui test [#98](https://github.com/jupyterlab/jupyter-chat/pull/98) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-10-21&to=2024-11-22&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-10-21..2024-11-22&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2024-10-21..2024-11-22&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-10-21..2024-11-22&type=Issues)

## 0.5.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.4.0...52019670352c8011c5f22726bf87b5b1141b63ae))

### Enhancements made

- Add typing notifications [#85](https://github.com/jupyterlab/jupyter-chat/pull/85) ([@brichet](https://github.com/brichet))
- Send with selection [#82](https://github.com/jupyterlab/jupyter-chat/pull/82) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix duplicated chats [#87](https://github.com/jupyterlab/jupyter-chat/pull/87) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Update jupyter_collaboration dependency [#90](https://github.com/jupyterlab/jupyter-chat/pull/90) ([@brichet](https://github.com/brichet))
- Bundle @jupyter/chat [#89](https://github.com/jupyterlab/jupyter-chat/pull/89) ([@brichet](https://github.com/brichet))
- Improve dev script [#88](https://github.com/jupyterlab/jupyter-chat/pull/88) ([@brichet](https://github.com/brichet))
- Refactor UI tests [#86](https://github.com/jupyterlab/jupyter-chat/pull/86) ([@brichet](https://github.com/brichet))
- Fix the update snapshot workflow [#84](https://github.com/jupyterlab/jupyter-chat/pull/84) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-09-13&to=2024-10-21&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-09-13..2024-10-21&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-09-13..2024-10-21&type=Issues)

## 0.4.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.3.1...67dbc0d100da651bfbaaf8a52ddf1490b18128ee))

### Enhancements made

- Ychat update messages [#81](https://github.com/jupyterlab/jupyter-chat/pull/81) ([@brichet](https://github.com/brichet))
- Use getter and setter for the config in the collaborative chat [#77](https://github.com/jupyterlab/jupyter-chat/pull/77) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Shortcut to focus on the chat input [#80](https://github.com/jupyterlab/jupyter-chat/pull/80) ([@brichet](https://github.com/brichet))
- Fix labextension in develop mode in dev install [#79](https://github.com/jupyterlab/jupyter-chat/pull/79) ([@brichet](https://github.com/brichet))
- Reoganize the project to split typescript packages and extensions [#78](https://github.com/jupyterlab/jupyter-chat/pull/78) ([@brichet](https://github.com/brichet))
- Bump micromatch from 4.0.7 to 4.0.8 in the npm_and_yarn group across 1 directory [#76](https://github.com/jupyterlab/jupyter-chat/pull/76) ([@dependabot](https://github.com/dependabot))
- Bump webpack from 5.93.0 to 5.94.0 in the npm_and_yarn group across 1 directory [#75](https://github.com/jupyterlab/jupyter-chat/pull/75) ([@dependabot](https://github.com/dependabot))
- Bump the npm_and_yarn group across 3 directories with 3 updates [#73](https://github.com/jupyterlab/jupyter-chat/pull/73) ([@dependabot](https://github.com/dependabot))

### Documentation improvements

- Fix ReadTheDocs [#74](https://github.com/jupyterlab/jupyter-chat/pull/74) ([@jtpio](https://github.com/jtpio))
- Add documentation [#71](https://github.com/jupyterlab/jupyter-chat/pull/71) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-08-07&to=2024-09-13&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-08-07..2024-09-13&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2024-08-07..2024-09-13&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-08-07..2024-09-13&type=Issues) | [@jtpio](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2024-08-07..2024-09-13&type=Issues)

## 0.3.1

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.3.0...fe37f7ddc158787bf2a5a77343391379a6216b14))

### Enhancements made

- Improve ychat class on server side [#69](https://github.com/jupyterlab/jupyter-chat/pull/69) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-08-05&to=2024-08-06&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-08-05..2024-08-06&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-08-05..2024-08-06&type=Issues)

## 0.3.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.2.0...08b371dd6a9616b70d42a93165c5b18274ff00f9))

### Enhancements made

- Add a configChanged signal to the model [#68](https://github.com/jupyterlab/jupyter-chat/pull/68) ([@brichet](https://github.com/brichet))
- Code toolbar [#67](https://github.com/jupyterlab/jupyter-chat/pull/67) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Update to jupyterlab 4.2.x [#66](https://github.com/jupyterlab/jupyter-chat/pull/66) ([@brichet](https://github.com/brichet))
- Updated integration tests workflow [#65](https://github.com/jupyterlab/jupyter-chat/pull/65) ([@krassowski](https://github.com/krassowski))
- Bump the npm_and_yarn group across 2 directories with 4 updates [#63](https://github.com/jupyterlab/jupyter-chat/pull/63) ([@dependabot](https://github.com/dependabot))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-07-04&to=2024-08-05&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-07-04..2024-08-05&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2024-07-04..2024-08-05&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-07-04..2024-08-05&type=Issues) | [@krassowski](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Akrassowski+updated%3A2024-07-04..2024-08-05&type=Issues)

## 0.2.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/@jupyter/chat@0.1.0...234e231ccadb198409e6a4250fdcbe05c32895e7))

### Enhancements made

- Autocomplete commands [#57](https://github.com/jupyterlab/jupyter-chat/pull/57) ([@brichet](https://github.com/brichet))
- Buttons to mark chat as read [#56](https://github.com/jupyterlab/jupyter-chat/pull/56) ([@brichet](https://github.com/brichet))
- Add metadata to ychat, id to model and store last unread in localStorage [#54](https://github.com/jupyterlab/jupyter-chat/pull/54) ([@brichet](https://github.com/brichet))
- Add the panel tracker to the chat factory token [#47](https://github.com/jupyterlab/jupyter-chat/pull/47) ([@brichet](https://github.com/brichet))
- Notifications for unread messages [#43](https://github.com/jupyterlab/jupyter-chat/pull/43) ([@brichet](https://github.com/brichet))
- Stack consecutive messages from same user [#40](https://github.com/jupyterlab/jupyter-chat/pull/40) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix the initialization of the messages component [#60](https://github.com/jupyterlab/jupyter-chat/pull/60) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Fix bump version [#62](https://github.com/jupyterlab/jupyter-chat/pull/62) ([@brichet](https://github.com/brichet))
- Prevent dependabot from using yarn 4 [#59](https://github.com/jupyterlab/jupyter-chat/pull/59) ([@brichet](https://github.com/brichet))
- Use the Chat.IOptions as option for the Widget and Sidebar [#55](https://github.com/jupyterlab/jupyter-chat/pull/55) ([@brichet](https://github.com/brichet))
- Depend on `pydantic` directly instead of `langchain` [#48](https://github.com/jupyterlab/jupyter-chat/pull/48) ([@jtpio](https://github.com/jtpio))
- Refactoring to avoid unecessary react rendering [#44](https://github.com/jupyterlab/jupyter-chat/pull/44) ([@brichet](https://github.com/brichet))
- Add binder link in README and on PR [#41](https://github.com/jupyterlab/jupyter-chat/pull/41) ([@brichet](https://github.com/brichet))
- Fix the release workflow [#39](https://github.com/jupyterlab/jupyter-chat/pull/39) ([@brichet](https://github.com/brichet))
- Code refactoring [#38](https://github.com/jupyterlab/jupyter-chat/pull/38) ([@brichet](https://github.com/brichet))

### Documentation improvements

- Add screenshot to the README [#46](https://github.com/jupyterlab/jupyter-chat/pull/46) ([@jtpio](https://github.com/jtpio))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2024-05-16&to=2024-07-04&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2024-05-16..2024-07-04&type=Issues) | [@github-actions](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Agithub-actions+updated%3A2024-05-16..2024-07-04&type=Issues) | [@jtpio](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Ajtpio+updated%3A2024-05-16..2024-07-04&type=Issues) | [@welcome](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Awelcome+updated%3A2024-05-16..2024-07-04&type=Issues)

## 0.1.0

([Full Changelog](https://github.com/jupyterlab/jupyter-chat/compare/877bbc1a13706c69ad5b41b79a697ab64ac447e8...0b72a3b62a3615688d3e744d6fa52f76427f9cf5))

### Prior to this release

A lot of the UI components of this project come from [jupyter-ai](https://github.com/jupyterlab/jupyter-ai).

**Contributors** of the initial UI components, in the order of [Github contributors](https://github.com/jupyterlab/jupyter-chat/graphs/contributors):

@dlqqq | @3coins | @JasonWeill | @krassowski | @ellisonbg | @andrii-i | @aws-khatria | @garsonbyte | @markqiu | @aychang95 | @mschroering

### Enhancements made

- Messages as a list in collaborative chat document [#31](https://github.com/jupyterlab/jupyter-chat/pull/31) ([@brichet](https://github.com/brichet))
- Remove requirement to global awareness, which often fails to activate [#28](https://github.com/jupyterlab/jupyter-chat/pull/28) ([@brichet](https://github.com/brichet))
- Use the server time in collaborative chat [#26](https://github.com/jupyterlab/jupyter-chat/pull/26) ([@brichet](https://github.com/brichet))
- Edition and deletion of messages [#22](https://github.com/jupyterlab/jupyter-chat/pull/22) ([@brichet](https://github.com/brichet))
- Improve ychat [#18](https://github.com/jupyterlab/jupyter-chat/pull/18) ([@brichet](https://github.com/brichet))
- Toolbar factory [#16](https://github.com/jupyterlab/jupyter-chat/pull/16) ([@brichet](https://github.com/brichet))
- Propagate the config to all existing and newly created chat widget [#14](https://github.com/jupyterlab/jupyter-chat/pull/14) ([@brichet](https://github.com/brichet))
- Add commands, menu entry and launcher [#12](https://github.com/jupyterlab/jupyter-chat/pull/12) ([@brichet](https://github.com/brichet))
- Collaborative chat sidepanel [#11](https://github.com/jupyterlab/jupyter-chat/pull/11) ([@brichet](https://github.com/brichet))
- add a collaborative chat extension [#9](https://github.com/jupyterlab/jupyter-chat/pull/9) ([@brichet](https://github.com/brichet))
- Split the project in two packages: UI (npm) and jupyterlab extension [#3](https://github.com/jupyterlab/jupyter-chat/pull/3) ([@brichet](https://github.com/brichet))
- Add a model to the chat panel [#1](https://github.com/jupyterlab/jupyter-chat/pull/1) ([@brichet](https://github.com/brichet))

### Bugs fixed

- Fix message datetime [#29](https://github.com/jupyterlab/jupyter-chat/pull/29) ([@brichet](https://github.com/brichet))

### Maintenance and upkeep improvements

- Set the release workflows to use the jupyterlab releaser bot [#35](https://github.com/jupyterlab/jupyter-chat/pull/35) ([@brichet](https://github.com/brichet))
- Bump tar from 6.2.0 to 6.2.1 in /packages/jupyterlab-ws-chat/ui-tests in the npm_and_yarn group across 1 directory [#21](https://github.com/jupyterlab/jupyter-chat/pull/21) ([@dependabot](https://github.com/dependabot))
- Update the github organization from 'jupyterlab-contrib' to 'jupyterlab' [#20](https://github.com/jupyterlab/jupyter-chat/pull/20) ([@brichet](https://github.com/brichet))
- Add the @jupyter namespace to the NPM chat package [#17](https://github.com/jupyterlab/jupyter-chat/pull/17) ([@brichet](https://github.com/brichet))
- Integration tests [#13](https://github.com/jupyterlab/jupyter-chat/pull/13) ([@brichet](https://github.com/brichet))
- Monorepo improvements [#10](https://github.com/jupyterlab/jupyter-chat/pull/10) ([@brichet](https://github.com/brichet))
- Rename extension package [#8](https://github.com/jupyterlab/jupyter-chat/pull/8) ([@brichet](https://github.com/brichet))
- Remove @jupyter namespace from the package name [#6](https://github.com/jupyterlab/jupyter-chat/pull/6) ([@brichet](https://github.com/brichet))
- Update the github repo from QuantStack to jupyterlab-contrib [#5](https://github.com/jupyterlab/jupyter-chat/pull/5) ([@brichet](https://github.com/brichet))
- Add license-header action [#4](https://github.com/jupyterlab/jupyter-chat/pull/4) ([@brichet](https://github.com/brichet))
- Remove non relevant tests [#2](https://github.com/jupyterlab/jupyter-chat/pull/2) ([@brichet](https://github.com/brichet))

### Documentation improvements

- Monorepo improvements [#10](https://github.com/jupyterlab/jupyter-chat/pull/10) ([@brichet](https://github.com/brichet))

### Contributors to this release

([GitHub contributors page for this release](https://github.com/jupyterlab/jupyter-chat/graphs/contributors?from=2023-02-10&to=2024-05-16&type=c))

[@brichet](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Abrichet+updated%3A2023-02-10..2024-05-16&type=Issues) | [@dependabot](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Adependabot+updated%3A2023-02-10..2024-05-16&type=Issues) | [@welcome](https://github.com/search?q=repo%3Ajupyterlab%2Fjupyter-chat+involves%3Awelcome+updated%3A2023-02-10..2024-05-16&type=Issues)
