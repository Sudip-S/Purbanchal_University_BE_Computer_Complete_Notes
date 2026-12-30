# PU Companion

**[Open the study library](https://sudip-s.github.io/Purbanchal_University_BE_Computer_Complete_Notes/)** · [Calculate your CGPA](https://pu-gpa-calculators.vercel.app/) · [Suggest a resource](https://github.com/Sudip-S/Purbanchal_University_BE_Computer_Complete_Notes/issues/new?template=resource.yml)

A searchable library for Purbanchal University BE Computer students. Browse 22 resources, save files for offline study, and set a countdown for your next exam. This is an independent student project.

![PU Companion with search, semester filters, an exam countdown and past papers](preview.png)

## What’s available

| Collection | Contents |
| --- | --- |
| Semester 4 · Communication Systems | 17 pages of past questions and a syllabus |
| Semester 6 · Past questions | 72 pages across multiple subjects |
| Semester 6 · Multimedia Computing and Technology | Nine chapter slide decks and a course outline |
| Information System Design | Nine PDF chapters covering chapters 1, 2 and 4–10. Semester unconfirmed. |

## Study offline

Open the library online, select the bookmark beside a file and wait for the saved confirmation. Return to **Bookmarks** in the same browser to study offline. PDFs open in a page viewer with zoom and a direct link to the original. Slides and Word files download for use in a compatible app.

## Pick up where you left off

Reopen a PDF to resume at the last page you viewed. Use **First page** to start over, or the left and right arrow keys to turn pages. **Copy page link** lets a classmate open the same page. If the browser blocks clipboard access, copy the displayed link manually. A shared link needs an internet connection unless the recipient has already saved the document offline.

Reading positions, bookmarks, recent files, theme and exam date stay in the browser. Clearing site data removes them. Quick GPA excludes blank grades and counts F as zero. Use [PU Gradebook](https://pu-gpa-calculators.vercel.app/) to plan across semesters.

## Contribute

Use the [resource form](https://github.com/Sudip-S/Purbanchal_University_BE_Computer_Complete_Notes/issues/new?template=resource.yml) or open a pull request. Include the semester, subject, source and author. Share only materials you have permission to distribute and remove private student information. Please follow our [code of conduct](CODE_OF_CONDUCT.md).

## Development

Serve the repository root with a static HTTP server, for example `python -m http.server 8000 --bind 127.0.0.1`, and open [localhost](http://127.0.0.1:8000/). No build step is required. Edit [catalog.js](catalog.js) to add files. Increment the shell version in [sw.js](sw.js) when changing the site or catalog so returning browsers refresh their offline copy.

## Credits

The multimedia slides credit Ramesh Basaula. Study materials retain their original authorship. The original repository specifies MIT for contributions. The PDF viewer uses [Mozilla PDF.js](https://github.com/mozilla/pdf.js) 5.1.91 under the [Apache 2.0 license](vendor/PDFjs-LICENSE).
