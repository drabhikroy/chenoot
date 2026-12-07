# Chenoot 1.3.1

A maintenance release. It changes nothing about how items are written,
checked, or selected, so an instrument built in 1.3.1 comes out the same as one
built in 1.3.0.

## Your edits are kept

Changing an item's format, changing every item, or reversing the scale order on
a finished instrument is now saved with the run. Before, the change lived only
on screen, and reopening the run from the Library showed it as it was.

Runs are saved by writing a temporary file and renaming it, so a save that is
cut short cannot leave a damaged run behind. With more than five hundred saved
runs, the Library and the home page list the newest, and deleting every past
run removes all of them.

## Safer files

Cells in the CSV and REDCap exports that begin with a character a spreadsheet
reads as a formula are written as text, so opening an export cannot run
anything. The settings file is read without the keys that could change how
JavaScript treats the loaded object, so a settings file edited by something
other than Chenoot cannot alter its behavior.

Electron is updated to 43.8.6, which includes fixes for published security
advisories in earlier 43 releases.

## Smaller changes

Setup now warns, before the button that removes the models, that removing them
also removes them for other programs that use Ollama. A run request with an
item count outside 4 to 120 is refused by the application itself as well as by
the form.

The full list is in the changelog.
