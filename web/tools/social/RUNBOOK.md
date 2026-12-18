# Posting run: same post on every platform

The approvals sheet has one row per post per platform. Rows that belong together share the same text and image, and the run posts them in the same pass so LinkedIn, Facebook and X show the same thing.

1. Read the sheet. Take rows where Status is exactly "Approved for content" and the date and time are due.
2. Group rows by post (same Campaign ID prefix and image). Post the whole group in one pass.
3. For each platform, open its composer in the signed-in browser. Type the text, then the link.
4. Attach the image without a file dialog: open `https://www.candexa.ai/social/<file>.jpg` is not needed. Instead run `tools/social/attach-image.js` in the page, then `cxAttach('<image url>', '<name>.jpg', '<selector>')`. Selectors: X `input[data-testid="fileInput"]`; Facebook the image input inside the composer; LinkedIn the input shown after the media button opens the editor.
5. Check the preview shows the image, then press Post.
6. Write Posted at, Post URL and set Status to Posted. On any failure set Status to Failed and say why in Notes. Never retry blindly.
7. Never change a row to Approved, never edit approved text, never reply to anyone.
