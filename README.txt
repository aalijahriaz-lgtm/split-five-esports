SPLIT FIVE | HTML, CSS and JavaScript semester project

Open this extracted folder in VS Code. Use Live Server on index.html.
Keep the same browser and localhost address for every page. No Java, Python,
package manager or database server is required. HTTPS static hosting also works.

12 HTML pages
Home, About, Our Services, Blogs, Contact, Login, Sign up and five game guides.
All share a logo, navbar, social links and SVG icons. Try searching Blogs.

Database
database.json contains the clean data for submission. games.js supplies the
same game records on first load. database.js creates SplitFiveSemester in
IndexedDB with games (rank), users (email) and messages (auto ID).
In Chrome DevTools choose Application > IndexedDB > SplitFiveSemester.
Refresh the database view after adding data. About exports the public games.
Articles are pre-rendered in HTML. Editing IndexedDB does not rewrite pages.

Demo
Create a practice account with a unique test password of at least 10 characters.
Try a duplicate email and mismatched password, then log in. Check the name
in the header on another page. Log out and test an incorrect password.
Send a sample Contact message and inspect messages in IndexedDB.

This is client-side demonstration logic, not production authentication.
No real personal details or reused passwords. Accounts and messages are local
to the browser and site. Clearing browser storage removes them. No emails
are sent. No data syncs between visitors. The session uses sessionStorage.

Live website: https://legendary-tanuki-ee9118.netlify.app/
Source: https://github.com/aalijahriaz-lgtm/split-five-esports
