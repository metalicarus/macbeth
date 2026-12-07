# Macbeth manual

[Português](pt-BR.md) · [Español](es.md)

Macbeth is a text editor made for the theatre. The play is stored as structure (acts, scenes, stage directions, speeches and characters), and formatting happens on its own as you type. The same file gives you the text to read, the PDF to print, the scene table and the rehearsal.

- [Getting started](#getting-started)
- [The screen](#the-screen)
- [Writing](#writing)
- [Characters](#characters)
- [Layout and play language](#layout-and-play-language)
- [Directing: cuts, notes and revisions](#directing-cuts-notes-and-revisions)
- [Structure](#structure)
- [Rehearse](#rehearse)
- [Files](#files)
- [PDF](#pdf)
- [Look, language and updates](#look-language-and-updates)
- [Shortcuts](#shortcuts)

## Getting started

To install, see [Como instalar](../../README.md#como-instalar) in the README (in Portuguese; the table lists one file per system).

The first time it opens, Macbeth loads the **sample play**, the whole of Macbeth, and shows a quick guide to the screen. Feel free to change the sample: it is not saved unless you ask. To see it again, use the **?** menu → **Open sample play**; to replay the guide, **?** → **Welcome guide**.

To start your own play, click **New** (Ctrl+N). A new play comes with one act and one scene.

## The screen

- **Top bar:** the modes (**Write**, **Structure**, **Rehearse**), files (**New**, **Open**, **Import**, **Export PDF**, **Save**), the look (**Paper** or **Wings**), the buttons that show or hide the **Outline** and the **Play** panel, the interface language and the **?** menu.
- **Outline**, on the left: the play's acts and scenes, with how many speeches each scene has. Click a scene to go to it. Below, **In this scene** shows who speaks in the scene where the cursor is.
- **Page**, in the middle: the text of the play.
- **Play panel**, on the right: title page, language and layout, revisions, notes, characters and the play's dictionary.

**Zoom.** To read larger or see more text at once, use the **− 100% +** control above the page, **Ctrl+=** and **Ctrl+−**, or Ctrl + mouse wheel. Click the number, or press **Ctrl+0**, to go back to 100%. Zoom goes from 50% to 200%, only changes the screen (the PDF stays the same) and is kept on this computer.

## Writing

A play is made of **elements**: act, scene, stage direction and speech. A speech has three parts: the character name, an optional parenthetical (such as "aside" or "to Banquo") and the text.

You don't need to pick the element: **Enter** and **Tab** do it for you.

- **Enter** at the end of an element creates the next one, in the natural order: act → scene → stage direction → speech → another speech.
- **Enter** in the character name or the parenthetical moves to the speech text.
- **Tab** moves forward inside a speech: character → parenthetical → text. In a stage direction, **Tab** turns it into a speech, and what was written becomes the character name.
- **Shift+Tab** goes back to the character name; in an empty speech, it turns back into a stage direction.
- **Shift+Enter** breaks the verse line without leaving the speech.
- **(** in an empty name turns the speech into a stage direction; in the empty speech text, it opens the parenthetical.

Fountain-style shortcuts: in a stage direction, type "Act II", "Scene 3" or a name in capitals, such as "MACBETH", and press Enter. The direction becomes an act, a scene or a speech.

While you type a character name, Macbeth suggests the existing ones. Use ↑ and ↓ to choose, Enter to accept and go to the text, or Tab to accept and go to the parenthetical.

**Spelling.** Unknown words are underlined, in the play's language. Right-click one to see suggestions, ignore the word until you close the app, or add it to the **play's dictionary**. That dictionary is in the Play panel and travels with the file. Character names are accepted automatically.

## Characters

When you write a new name in a speech, the character is added on its own. In the Play panel, under **Characters**, you can:

- add characters before writing;
- rename: the name changes in every speech;
- change the colour, used in the scene table and in rehearsal;
- write a short description, shown on the PDF's character page;
- remove characters who have no speeches.

## Layout and play language

In the Play panel:

- **Layout:** **Inline**, the Brazilian edition standard (name, dash and speech on the same line), or **Centered**, the English standard (name centred above the speech). It applies to the screen and to the PDF.
- **Text language:** the language the play is written in. It drives the spell checker and how names are capitalised. It is separate from the interface language.
- **Title page:** title, subtitle and author. With a title, the PDF gets a title page and a character page.

## Directing: cuts, notes and revisions

**Cuts.** Select a passage and press **Ctrl+Shift+X** (or the **Cut** button). With no selection, it cuts the whole speech or stage direction. The passage is struck through in red, but the text is kept: press the shortcut again to restore it. **Show cuts** hides or shows the cut passages on screen.

**Notes.** With the cursor in a speech or stage direction, press **Ctrl+Alt+M** (or **New note** in the panel). The note shows as a numbered pin in the margin and is listed in the panel, where you can edit it, mark it as resolved or delete it. Notes don't go into the PDF.

**Coloured revisions.** Once the play is out, open **Revisions** in the panel and click **New revision**. From then on, whatever you change is marked in the revision's colour, with a bar in the margin. Colours follow the sequence used in theatre and film: blue, pink, yellow, green, goldenrod, buff, salmon and cherry. In the PDF, changed lines get an asterisk in the margin, each page shows the revision at the top, and the title page lists all of them.

- Only the current revision is marked. When you start the next one, the previous marks leave the text and it stays in the history.
- Undoing a change removes its mark.
- Cuts and notes don't count as changes.

## Structure

**Structure** mode shows a table: one character per row, one scene per column, and a square where the character speaks. Click a name to highlight it, or a square to go to that scene in the text. It shows who is on stage, how much each one speaks and which parts never meet.

## Rehearse

In **Rehearse** mode, pick the character under **I'm rehearsing** and the section (one scene or the whole play). Your lines show as **Hidden**, **First letters** or **Visible**. The cue (the end of the previous speech, or the whole speech) is highlighted.

Under **Text size**, make the rehearsal text larger or smaller (also with Ctrl+= and Ctrl+−), separately from the Write zoom.

Say your line, then check it: click it or press **Space** (or Enter) to reveal it. The counter shows how many lines you have checked; **Start over** goes back to the beginning.

## Files

- **Save** (Ctrl+S) writes the play to a `.mbth` file. **Save as** (Ctrl+Shift+S) saves under another name.
- **Open** (Ctrl+O) opens a `.mbth`. On the computer, you can also double-click the file. The arrow next to **Open** lists **recently opened** files.
- **Import** (Ctrl+I) brings in a play from `.docx` (Word), `.odt` (LibreOffice) or Fountain. Macbeth tries to recognise acts, scenes, characters and speeches; check the result and save it as `.mbth`.
- **Backup copy:** while there are unsaved changes, Macbeth keeps a copy every few seconds. If the app or the computer crashes, it offers to recover your work the next time it opens. Your file is never touched.

A `.mbth` file keeps everything: text, characters, cuts, notes, revisions and the play's dictionary.

## PDF

**Export PDF** (Ctrl+P) creates an A4 PDF in Courier Prime with numbered pages. With a title, it starts with the title page and the character page, in order of first appearance.

If the play has cuts, there are two versions:

- **Performance PDF** (Ctrl+P): without the cut passages.
- **Director's PDF** (Ctrl+Shift+P): with the cuts struck through.

## Look, language and updates

- **Paper** is the light look, for writing by day; **Wings** is the dark one, for the rehearsal room.
- The interface language (Portuguese, English or Spanish) is in the button next to the **?** menu. By default, it follows the system.
- On the computer, Macbeth checks for new versions when it opens and asks before installing. Unsaved work goes to the backup copy and comes back after the update.

## Shortcuts

The **?** menu → **Keyboard shortcuts** (or Ctrl+/ or F1) shows the full list. On macOS, use ⌘ instead of Ctrl.

| Shortcut | What it does |
|---|---|
| Ctrl+N | New play |
| Ctrl+O | Open |
| Ctrl+I | Import `.docx`, `.odt` or Fountain |
| Ctrl+S / Ctrl+Shift+S | Save / Save as |
| Ctrl+P / Ctrl+Shift+P | Performance PDF / Director's PDF |
| Enter | Next element |
| Tab / Shift+Tab | Forward / back inside a speech |
| Shift+Enter | Break the verse line |
| Ctrl+Z / Ctrl+Shift+Z | Undo / Redo |
| Ctrl+Shift+X | Cut or restore |
| Ctrl+Alt+M | New note |
| Ctrl+= / Ctrl+− / Ctrl+0 | Zoom in / out / back to 100% |
| Space | In rehearsal, reveal your next line |
| Ctrl+/ or F1 | Keyboard shortcuts |
