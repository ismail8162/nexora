// NEXORA tool guides: what each tool does and common questions, shown under every tool.
// Keep every sentence true to what the tool actually does in nexora.js.
window.NX_GUIDES = {
  'image-to-pdf': {
    about: 'Combine photos, scans and screenshots into one PDF, one image per page, in the order you choose. You can rotate any image before converting, and choose the page size, margin and image quality.',
    faq: [
      ['Which page size should I choose?', 'A4 (auto) turns each page to portrait or landscape to match its image. "Same as image size" makes every page exactly as big as its image, with no white border. Letter is the usual paper size in the USA.'],
      ['Can I change the order of the pages?', 'Yes. Each image becomes one page in the order of the list. Move images with the up and down arrows, sort them A to Z, reverse the list, or tap an image\'s number to send it to another position.'],
      ['How do I make the PDF smaller?', 'Choose Medium or Low quality. The images are compressed more, which makes the file smaller but slightly less sharp.'],
    ]},
  'jpg-to-pdf': {
    about: 'Turn one or many JPG photos into a single PDF, one photo per page. Arrange the photos in any order and rotate them before converting.',
    faq: [
      ['Can I add PNG or WEBP images too?', 'This tool takes JPG files only. Use Image to PDF to mix JPG, PNG, WEBP, GIF and BMP images in one PDF.'],
      ['Is there a limit on the number of photos?', 'NEXORA sets no fixed limit. Very many large photos need more memory, so on a phone it can help to convert them in smaller groups.'],
    ]},
  'png-to-pdf': {
    about: 'Turn PNG images, such as screenshots and diagrams, into a single PDF with one image per page, in the order you choose.',
    faq: [
      ['What happens to transparent areas?', 'Transparent parts of a PNG become white in the PDF.'],
      ['Can I rotate a screenshot before converting?', 'Yes. Use the rotate button next to the image in the list.'],
    ]},
  'merge-pdf': {
    about: 'Join two or more PDF files into one document. Pages are copied as they are, in the order of your list, so text stays sharp and selectable.',
    faq: [
      ['Can I choose the order of the files?', 'Yes. Move files up and down with the arrows, sort them A to Z, reverse the list, or tap a file\'s number to move it to another position.'],
      ['Can I merge password-protected PDFs?', 'Not directly. Remove the password with the Unlock PDF tool first, then merge the unlocked file.'],
      ['Are my original PDFs changed?', 'No. NEXORA creates a new merged PDF and leaves your original files as they are.'],
    ]},
  'split-pdf': {
    about: 'Break one PDF into several smaller PDFs: every page as its own file, by page ranges that you type, or every N pages.',
    faq: [
      ['How do I write page ranges?', 'Separate ranges with commas. For example 1-3, 4-6, 7 creates three files: pages 1 to 3, pages 4 to 6, and page 7.'],
      ['How do I download all the parts at once?', 'When there are several output files, use the button to download them all together as one ZIP file.'],
    ]},
  'rotate-pdf': {
    about: 'Rotate PDF pages that are sideways or upside down. Rotate all pages, or only the pages you pick, by 90° right, 180° or 90° left.',
    faq: [
      ['Does rotating reduce quality?', 'No. Only the rotation of the page changes. The text and images on the page are not redrawn.'],
      ['Can I rotate only some pages?', 'Yes. All pages are selected at first. Tap pages to remove them from the selection, or type a range such as 2, 5-7.'],
    ]},
  'delete-pages': {
    about: 'Remove pages you do not need from a PDF, such as blank pages, adverts or extra copies. Tap the pages to delete, or type their numbers.',
    faq: [
      ['Can I delete every page?', 'No. At least one page has to remain in the PDF.'],
      ['Is the original file changed?', 'No. A new PDF without the selected pages is saved, and your original stays as it is.'],
    ]},
  'extract-pages': {
    about: 'Copy selected pages out of a PDF into a new PDF, or save each selected page as its own separate PDF file.',
    faq: [
      ['How is this different from Split PDF?', 'Extract keeps only the pages you pick. Split divides the whole document into parts.'],
      ['Do the pages keep their quality?', 'Yes. Pages are copied as they are, without being converted to images.'],
    ]},
  'reorder-pages': {
    about: 'Change the order of the pages in a PDF. Move each page left or right with the arrows, or send it straight to any position, then save the result as a new PDF.',
    faq: [
      ['Can I also delete pages here?', 'This tool only changes the order. Use Delete PDF pages to remove pages.'],
    ]},
  'watermark-pdf': {
    about: 'Stamp text such as CONFIDENTIAL or DRAFT, or an image such as a logo, on every page of a PDF. Choose the position, size, colour and how see-through it is.',
    faq: [
      ['Can the text watermark be in Urdu or Hindi?', 'Not yet. Text watermarks support English letters, numbers and common symbols. To use another script, make an image of your text and add it as an image watermark.'],
      ['Which image works best as a watermark?', 'A PNG with a transparent background, such as a logo, gives the cleanest result. Use the opacity slider to make it lighter.'],
    ]},
  'page-numbers': {
    about: 'Add page numbers to every page of a PDF. Choose one of six positions, a style such as "Page 1 of 10", the first number, the text size, and whether to skip the cover page.',
    faq: [
      ['Can numbering start from a number other than 1?', 'Yes. Set "Start numbering at" to any number, for example 5 to continue numbering from another document.'],
      ['How do I leave the cover page without a number?', 'Turn on the option to skip the first page. Numbering then starts on page 2.'],
    ]},
  'pdf-to-jpg': {
    about: 'Save every page of a PDF, or only the pages you list, as JPG images. Choose the resolution and JPG quality.',
    faq: [
      ['Which resolution should I choose?', '72 DPI is enough for viewing on a screen, 150 DPI is a good everyday choice, and 300 DPI is best for printing but makes larger files.'],
      ['Can I convert only some pages?', 'Yes. Type the pages you need, such as 1-3, 5. Leave the box empty to convert all pages.'],
    ]},
  'pdf-to-png': {
    about: 'Save PDF pages as PNG images. PNG keeps text and lines crisp, which is useful for documents, charts and drawings.',
    faq: [
      ['Should I use PNG or JPG?', 'PNG files are larger but keep sharp edges. JPG files are smaller and are fine for photos.'],
    ]},
  'pdf-to-text': {
    about: 'Pull all the text out of a PDF into a plain TXT file that you can copy, edit or search. Optionally mark where each page starts.',
    faq: [
      ['Why did I get an empty file?', 'Scanned PDFs are made of photos of pages and contain no text. Use the OCR PDF tool to read the text of scanned pages.'],
      ['Is the formatting kept?', 'No. Only the text is extracted, without fonts, colours or images.'],
    ]},
  'pdf-metadata': {
    about: 'See the hidden details of a PDF: title, author, the app that created it, creation and change dates, number of pages, page size, PDF version, and whether it is encrypted or has form fields.',
    faq: [
      ['Why do some fields show a dash?', 'The person or app that created the PDF did not fill in that detail.'],
    ]},
  'extract-images-pdf': {
    about: 'Save the pictures that are inside a PDF as separate PNG or JPG files. Small images such as icons and lines can be skipped, and you can limit the search to certain pages.',
    faq: [
      ['Why were no images found in my scanned PDF?', 'Some scanners store pages in a way this tool cannot pick out. Use PDF to JPG to save whole pages as images instead.'],
      ['Will the same logo be saved many times?', 'No. A picture that appears on several pages is saved only once.'],
    ]},

  'jpg-to-png': {about: 'Convert JPG photos to PNG images. Several files can be converted at once.', faq: [['Will PNG make my photo look better?', 'No. PNG saves the image without further loss, but it cannot bring back detail that the JPG already lost. PNG files are usually larger.']]},
  'png-to-jpg': {about: 'Convert PNG images to JPG to make them smaller and easier to share. Choose the JPG quality.', faq: [['What happens to transparent areas?', 'JPG does not support transparency, so transparent parts become white.']]},
  'jpg-to-webp': {about: 'Convert JPG photos to WEBP, a modern image format that is widely used on websites. Choose the quality.', faq: [['Can every app open WEBP files?', 'Current browsers and most phones open WEBP. Some older programs do not; for those, keep a JPG copy.']]},
  'png-to-webp': {about: 'Convert PNG images to WEBP, a modern image format that is widely used on websites. Choose the quality.', faq: [['Is transparency kept?', 'WEBP supports transparency, so transparent areas are kept.']]},
  'webp-to-jpg': {about: 'Convert WEBP images, often saved from websites, to JPG so they open in any app.', faq: [['What about transparent WEBP images?', 'Transparent parts become white, because JPG does not support transparency.']]},
  'webp-to-png': {about: 'Convert WEBP images to PNG, keeping transparency, so they open in any app.', faq: [['Are animated WEBP files supported?', 'Only the first frame of an animation is saved.']]},
  'image-converter': {
    about: 'Convert JPG, PNG, WEBP, GIF and BMP images to JPG, PNG, WEBP or BMP in one step, for one image or many.',
    faq: [
      ['What happens to an animated GIF?', 'Only the first frame of the animation is converted.'],
      ['Which format should I pick?', 'JPG for photos, PNG for screenshots and images with sharp edges or transparency, WEBP for small files on websites, and BMP only when an older program needs it.'],
    ]},
  'image-compressor': {
    about: 'Make images smaller in KB or MB so they upload and send faster. Choose JPG or WEBP output, a quality level, and an optional maximum size in pixels.',
    faq: [
      ['How small will my image get?', 'It depends on the image. After compressing, NEXORA shows how much smaller each file became. If a file did not get smaller, try a lower quality or a smaller maximum size.'],
      ['Which quality should I use?', 'Around 70% usually keeps photos looking good while saving a lot of space. Lower values give smaller files with more visible loss.'],
    ]},
  'image-resizer': {
    about: 'Change the width and height of images, either by a percentage or to exact pixel sizes, keeping the proportions if you want.',
    faq: [
      ['How do I keep the image from stretching?', 'Leave "Keep aspect ratio" on. The height is then worked out from the width you enter.'],
      ['Can I make an image bigger?', 'Yes, up to 200% or a larger pixel size, but enlarging cannot add real detail, so the result may look soft.'],
    ]},
  'image-cropper': {
    about: 'Cut out the part of an image you want to keep. Drag the crop box, resize it from the corners, and choose a free shape or a fixed ratio such as square or 16:9.',
    faq: [
      ['Which ratio should I use for social media?', '1:1 is square, 4:3 and 16:9 are landscape, and 3:4 and 9:16 are portrait, which suits phone stories.'],
    ]},
  'image-rotator': {
    about: 'Rotate images by 90° or 180°, or flip them horizontally or vertically, for one image or many at once.',
    faq: [
      ['What does flip do?', 'Horizontal flip mirrors the image left to right; vertical flip turns it upside down like a reflection in water.'],
    ]},

  'xlsx-to-csv': {
    about: 'Save Excel (XLSX, XLS) and OpenDocument (ODS) sheets as CSV files. Each sheet becomes its own CSV file, or only the first sheet is converted.',
    faq: [
      ['Why does Urdu text look broken when I open the CSV in Excel?', 'Keep the UTF-8 BOM option on. It tells Excel how to read Urdu, Arabic and other scripts correctly.'],
      ['Should I use comma or semicolon?', 'Comma is the usual choice. Some European versions of Excel expect semicolons; pick that if columns do not separate correctly.'],
    ]},
  'csv-to-xlsx': {
    about: 'Turn CSV, TSV and text tables into Excel XLSX workbooks. NEXORA can detect the separator and recognise numbers and dates. Several CSV files can go into one workbook as separate sheets.',
    faq: [
      ['My columns are all in one cell. What do I do?', 'Choose the separator yourself (comma, semicolon or tab) instead of automatic detection.'],
      ['Why are leading zeros removed from codes like 00123?', 'When number detection is on, such values are read as numbers. Turn the option off to keep every value exactly as text.'],
    ]},
  'xls-to-xlsx': {
    about: 'Upgrade old Excel 97–2003 (XLS) and OpenDocument (ODS) files to the modern XLSX format. Data, formulas and all sheets are carried over.',
    faq: [
      ['Is the formatting kept exactly?', 'Not always. Values, formulas and number formats are carried over, but some colours, borders and other formatting can be lost.'],
    ]},
  'xlsx-to-pdf': {
    about: 'Turn Excel sheets (XLSX, XLS, ODS) into a clean, printable PDF table. Wide tables switch to landscape automatically, the heading row repeats on every page, and long text wraps inside its cell.',
    faq: [
      ['Why is the text in my PDF not selectable?', 'When a sheet contains Urdu, Hindi or other non-Latin text, pages are drawn as images so that every script shows correctly. Sheets with only English text produce normal selectable text.'],
      ['Are charts and colours included?', 'No. The PDF shows the cell values as a table, without charts, pictures or cell colours.'],
    ]},
  'csv-to-pdf': {
    about: 'Turn CSV data into a neat PDF table, ready to print or share, with optional grid lines and a bold heading row repeated on every page.',
    faq: [
      ['My table is too wide for the page. What can I do?', 'Choose Landscape or a smaller text size. Columns are also narrowed automatically to fit the page width.'],
    ]},
  'excel-to-json': {
    about: 'Convert Excel or CSV data to JSON for apps, websites and APIs. Each row can become an object named by the heading row, or a simple list of values.',
    faq: [
      ['What happens with several sheets?', 'The JSON becomes an object with one entry per sheet, named after the sheet.'],
      ['How are dates written?', 'Dates are written as text in the form 2026-01-15, with the time added when the cell has one.'],
    ]},
  'json-to-excel': {
    about: 'Convert JSON data into an Excel XLSX table. Lists of objects become rows with one column per field, nested objects become columns such as address.city, and an object of lists becomes one sheet per list.',
    faq: [
      ['What happens to lists inside a record?', 'A list of simple values is joined with commas in one cell; more complex lists are kept as JSON text in the cell.'],
      ['Why did I get an error?', 'The file must be valid JSON. The error message says where the problem is.'],
    ]},
  'xlsx-to-html': {
    about: 'Turn Excel sheets into a simple web page with HTML tables that opens in any browser and can be put on a website.',
    faq: [
      ['Is styling included?', 'The page has a clean, simple table style. Cell colours and fonts from Excel are not copied.'],
    ]},

  'docx-to-txt': {
    about: 'Extract all the text from Word DOCX documents into plain TXT files. Table cells are separated by tabs, and deleted tracked changes are left out.',
    faq: [
      ['Does it work with old .doc files?', 'No. Only the modern .docx format is supported. Open an old .doc in Word and save it as .docx first.'],
    ]},
  'txt-to-docx': {
    about: 'Turn plain text files into Word DOCX documents with the font and size you choose. Each line becomes a paragraph, and Urdu and Arabic lines are set right-to-left automatically.',
    faq: [
      ['Which font should I choose for Urdu?', 'The document stores the font name you pick; Word shows Urdu with a suitable font installed on your computer. You can change the font later in Word.'],
    ]},
  'txt-to-pdf': {
    about: 'Turn a plain text file into a PDF with A4 or Letter pages, your choice of text size and optional page numbers. Long lines wrap automatically.',
    faq: [
      ['Why is the text not selectable in my PDF?', 'When the text contains Urdu, Hindi or other non-Latin script, pages are drawn as images so every letter shows correctly. English text produces normal selectable text.'],
    ]},

  'word-counter': {
    about: 'Count words, characters (with and without spaces), sentences, paragraphs and lines, and see an estimated reading and speaking time. Type or paste text, or choose a TXT, DOCX or PDF file.',
    faq: [
      ['How is reading time worked out?', 'Reading time assumes 200 words per minute, and speaking time assumes 130 words per minute.'],
      ['Does it count Urdu words?', 'Yes. Words in Urdu, Hindi and other scripts are counted, and the Urdu full stop (۔) and question mark (؟) end sentences.'],
    ]},
  'text-extractor': {
    about: 'Take the text out of PDF, Word (DOCX), Excel (XLSX, XLS, CSV), PowerPoint (PPTX), OpenDocument (ODT), RTF, HTML, JSON, XML and text files, each into a TXT file or all into one.',
    faq: [
      ['Why is some file empty?', 'Scanned documents contain pictures of text, not text itself. NEXORA tells you which files had no text.'],
      ['Are slide notes from PowerPoint included?', 'The text on each slide is extracted, slide by slide. Speaker notes are not included.'],
    ]},
  'doc-metadata': {
    about: 'See the details stored inside a file: author, title, dates and page count for PDF and Office files, and size, camera and date taken for photos, plus the file\'s real format.',
    faq: [
      ['Does it show the GPS location of a photo?', 'It tells you whether a photo contains location data, but does not display the coordinates.'],
      ['Can it change or remove metadata?', 'No. This tool only shows the details.'],
    ]},
  'file-size-checker': {
    about: 'See the exact size of many files at once, with a total, and check them against an upload limit in MB. Files that are too large are highlighted, and you can save the list as a CSV file.',
    faq: [
      ['How is MB calculated?', 'The limit uses 1 MB = 1,048,576 bytes, the way Windows and most upload forms count it.'],
    ]},
  'format-detector': {
    about: 'Find out what a file really is by reading its first bytes, even when its extension is wrong or missing. Files whose extension does not match their content are highlighted.',
    faq: [
      ['Why would a file have the wrong extension?', 'Files are sometimes renamed by mistake or saved by apps with a generic name. Knowing the real format tells you which app or NEXORA tool can open it.'],
    ]},
  'zip-creator': {
    about: 'Pack several files of any type into one ZIP file that is easy to send or store. Name the ZIP and choose the compression level.',
    faq: [
      ['Why did my ZIP not get much smaller?', 'Photos, videos, PDFs and Office files are already compressed, so zipping them saves little space. Text files usually shrink a lot.'],
      ['What if two files have the same name?', 'The second one is renamed with a number, such as photo (2).jpg, so nothing is overwritten.'],
    ]},
  'zip-extractor': {
    about: 'Open a ZIP file and download the files inside it one by one. System files such as __MACOSX are skipped, and the folder path is shown for each file.',
    faq: [
      ['Can it open password-protected ZIP files?', 'Not yet. Password-protected ZIP files cannot be opened.'],
      ['Are RAR and 7z files supported?', 'No. Only ZIP files are supported.'],
    ]},
  'compress-pdf': {
    about: 'Make a PDF file smaller. Light compression rebuilds the file more tightly and keeps the text, links and quality. Strong compression turns every page into a picture, which makes scanned and photo-heavy PDFs much smaller.',
    faq: [
      ['Which compression should I choose?', 'Try Light first: nothing changes in how the PDF looks. If the file is still too big, use Strong. Strong works best for scans and PDFs full of photos.'],
      ['Can I still copy text after Strong compression?', 'No. With Strong compression the pages become pictures, so text cannot be selected or searched. Use Light compression or the OCR PDF tool if you need the text.'],
      ['Why did I get a message that the file could not be made smaller?', 'Some PDFs are already as small as they can be. NEXORA tells you instead of giving you a file that is the same size or bigger.'],
    ]},
  'pdf-to-word': {
    about: 'Copy the text of a PDF into an editable Word (DOCX) document, line by line, with each PDF page on its own Word page. Choose the font and size, and which pages to convert.',
    faq: [
      ['Is the layout kept?', 'Only the text and its line breaks are copied. Pictures, tables, colours and exact positions are not, so check the document before you use it.'],
      ['Why do I get a "No text was found" message?', 'Scanned PDFs are pictures of pages and contain no text. Run them through OCR PDF first, then convert the result to Word.'],
    ]},
  'pdf-to-excel': {
    about: 'Put the text and tables of a PDF into an Excel (XLSX) workbook. Each line of the PDF becomes a row, and text separated by a wide gap goes into the next column, so most simple tables land in proper columns. Numbers are saved as numbers.',
    faq: [
      ['Will my table come out perfect?', 'Tables with clear gaps between columns usually do. Tables with merged cells, wrapped text or no space between columns may need some fixing in Excel.'],
      ['Can I get all pages in one sheet?', 'Yes. Choose "All pages in one sheet". By default every page gets its own sheet.'],
    ]},
  'pdf-repair': {
    about: 'Try to fix a damaged PDF that will not open or shows errors. NEXORA first rebuilds the structure of the file, which keeps text and pictures. If that is not possible, it rebuilds the PDF from every page it can still read.',
    faq: [
      ['Can every PDF be repaired?', 'No. If too much of the file is missing or broken, no readable pages can be found and NEXORA tells you so.'],
      ['Why can I not select text in my repaired PDF?', 'When the structure could not be rebuilt, the readable pages were saved as pictures. The message under the result tells you which kind of repair was done.'],
    ]},
  'docx-to-rtf': {
    about: 'Turn Word (DOCX) documents into RTF (Rich Text Format), which almost every word processor can open. Text, line breaks, bold, italic and underline are kept, and Urdu text stays right-to-left.',
    faq: [
      ['Are pictures and tables copied?', 'No. Only the text and its bold, italic and underline styles are copied.'],
      ['Can I convert old .doc files?', 'No. Only DOCX files are supported.'],
    ]},
  'rtf-to-docx': {
    about: 'Turn RTF documents into Word (DOCX). Text, paragraphs, bold, italic and underline are kept, including Urdu and other languages.',
    faq: [
      ['Is the page layout kept?', 'No. Margins, columns, pictures and tables are not copied. Choose the font and size the new document should use.'],
    ]},
  'odt-to-docx': {
    about: 'Turn OpenDocument text files (ODT, made by LibreOffice or OpenOffice) into Word (DOCX). The text, paragraphs, headings and tabs are kept.',
    faq: [
      ['Is the formatting kept?', 'No. Bold, colours, pictures and page layout are not copied; only the text and its paragraphs are.'],
    ]},
  'html-to-pdf': {
    about: 'Turn a saved web page (an HTML file) into a PDF with its text in reading order. Headings, paragraphs and lists keep their own lines, and code such as scripts and styles is left out.',
    faq: [
      ['Does the PDF look like the web page?', 'No. The text is kept, but pictures, colours and the page design are not. Save a web page as HTML first, then choose that file here.'],
      ['Can I paste a web address?', 'No. NEXORA does not go online to fetch pages; choose an HTML file that is on your device.'],
    ]},
  'protect-pdf': {
    about: 'Lock a PDF with a password using strong 256-bit AES encryption. Nobody can open the file without the password. You can also choose whether printing, copying text and editing are allowed.',
    faq: [
      ['What if I forget the password?', 'NEXORA does not save your password and cannot recover it. Keep a copy of the original file, or write the password down somewhere safe.'],
      ['Do the printing and copying limits always work?', 'Most PDF apps respect them, but some apps ignore them. The password to open the file always works.'],
      ['Is my password sent anywhere?', 'No. The PDF is locked on your device and the password is never stored or uploaded.'],
    ]},
  'unlock-pdf': {
    about: 'Remove the password from a PDF when you know the password, so it opens without asking next time. Works with PDFs locked with 40-bit or 128-bit RC4, 128-bit AES and 256-bit AES.',
    faq: [
      ['Can NEXORA unlock a PDF without the password?', 'No. You must type the password of the PDF. NEXORA does not guess or break passwords.'],
      ['Which password should I type?', 'Either the password that opens the file, or its owner password, works.'],
    ]},
  'pdf-to-pptx': {
    about: 'Turn a PDF into a PowerPoint (PPTX) presentation with one slide per page. Each slide shows the page as a sharp picture, so the slides look exactly like the PDF. The slide size matches the first page.',
    faq: [
      ['Can I edit the text on the slides?', 'No. Each page is placed as a picture. You can add new text boxes on top of it in PowerPoint.'],
      ['How do I make the file smaller?', 'Choose Normal picture quality, or convert only the pages you need.'],
    ]},
  'image-to-gif': {
    about: 'Turn one picture into a GIF, or several pictures into an animated GIF that plays them in order. Choose how long each picture shows, how large the GIF is, and whether it repeats.',
    faq: [
      ['Why do my photos look slightly grainy?', 'A GIF can only show 256 colours per picture, so smooth colour changes in photos get small steps. Graphics, logos and screenshots look clean.'],
      ['Can I change the order of the pictures?', 'Yes. The pictures play in the order of the list, which you can change before making the GIF.'],
    ]},
  'ocr-image': {
    about: 'Read the text in a photo, screenshot or scan and save it as a TXT file you can copy and edit. Works on your device for English and Urdu text, without uploading the picture.',
    faq: [
      ['How do I get the best result?', 'Use a sharp, well-lit picture with the text straight. Choose the language of the text. Rotate the picture first if the text is sideways.'],
      ['Can it read handwriting?', 'Printed text works best. Neat handwriting is sometimes read, but often with mistakes.'],
      ['Why does it take a moment to start?', 'The text reader is loaded the first time you use it. After that it starts faster.'],
    ]},
  'ocr-pdf': {
    about: 'Make a scanned PDF searchable. NEXORA reads the text on each page and hides it behind the page, so the pages look exactly the same but the text can be found, selected and copied. Works for English and Urdu.',
    faq: [
      ['Will my PDF look different?', 'No. The pages stay the same; only invisible text is added behind them.'],
      ['Which pages are read?', 'All pages, or the ones you choose. Pages that already have text are skipped unless you turn that option off.'],
      ['Can I also get the text as a file?', 'Yes. Turn on "Also save the text as a TXT file".'],
    ]},
};
