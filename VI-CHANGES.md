# Vietnamese changes for review — Printed menu build

For Linh. Every Vietnamese line this build adds or changes, page by page: page · English · old VI · new VI. 111 lines, plus 11 dish and drink names that now stay as written. Anything not listed here is the Vietnamese the site already had.

- **Old VI** is what the live site said before this build. “—” means there was no Vietnamese (a new line, or the old site showed English only). Where the English line itself changed, the old English is noted in brackets.
- Lines marked “in the source, never shown” were written in the old generator but never reached a page.
- To change a line, edit it in `build/gen.py` (or `build/menu-data.json` for the menu), in the `t('English', 'Tiếng Việt')` pair, and rebuild.
- Not listed: typographic-only changes (straight to curly quotes, dash spacing). The applicant privacy notice was unchanged until 23 December 2026: its changes of that day are in the first section below.

## Applying for a job is a form, and the applications have a page of their own, 23 Dec 2026

The Apply buttons used to open the applicant’s email app, and on a phone that asks for an app that is set up and a CV file to attach. On an open role’s page they now open a window with a form, and the site says plainly whether the application was saved. Email stays as the other way. The team reads the applications on a new page behind its own password, `/applications/`.

**The window’s lines, the sentence on /jobs/, the line in each job description, “Muốn gửi qua email?” and the three changes to the applicants’ notice are Arman’s, word for word from his brief of 23 December.** **Everything else here is new and waits for Linh’s check**: three lines of the window the brief didn’t have (marked below), and the applications’ page with its sign-in page and its tile (staff only). Lines the new pages share with the back office’s and the email list’s (“Đăng nhập”, “Đăng xuất”, “Đang tải…”, “Nội bộ”, the three lines about a wrong password, “Danh sách cần JavaScript…”) are word for word the ones already there, and aren’t listed.

### The window: /jobs/sous-chef/, /jobs/pizza-chef/, /jobs/line-cook/, /jobs/commis/ (each open role’s page)

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| an open role’s page | the window’s title: Apply: [the role’s title], as in Apply: Pizza Chef | — | Ứng tuyển: [tên vị trí], như Ứng tuyển: Pizza Chef (Bếp pizza) |
| an open role’s page | the first four boxes: Your name · Phone or Zalo · Email (optional) · When can you start? | — | Họ tên · Số điện thoại hoặc Zalo · Email (không bắt buộc) · Bạn có thể bắt đầu khi nào? |
| an open role’s page | the hint under “When can you start?”: Right away, after Tết, or a date | — | Đi làm ngay, sau Tết, hoặc một ngày cụ thể |
| an open role’s page | the next box is the role’s own question, the one in its description and in the email the button used to open | the role’s question | unchanged |
| an open role’s page | the box for past jobs: The jobs you’ve done, in a few lines (or attach your CV) | — | Vài dòng về những công việc bạn đã làm (hoặc đính kèm CV) |
| an open role’s page | the box for a file: Your CV: a PDF or a photo, up to 5 MB | — | CV của bạn: tệp PDF hoặc ảnh chụp, tối đa 5 MB |
| an open role’s page | the tick box, not ticked: Keep my details for 12 months, in case another role opens. | — | Lưu thông tin của tôi trong 12 tháng, phòng khi có vị trí khác. |
| an open role’s page | the button, and the button while the form is on its way: Send application · Sending… | — | Gửi hồ sơ · Đang gửi… |
| an open role’s page | under the button, with “applicant privacy notice” a link to the notice: By sending this, you agree that Sol (Aurelian Company Limited) may use it to consider you for this role. See the applicant privacy notice. | — | Khi gửi, bạn đồng ý để Sol (Công ty TNHH Aurelian) dùng thông tin này để xem xét bạn cho vị trí này. Xem thông báo bảo mật dành cho ứng viên. |
| an open role’s page | in place of the form, once it is saved: Thank you. We have your application. We’ll read it within 5 working days and reply, whatever the answer. | — | Cảm ơn bạn. Chúng tôi đã nhận được hồ sơ. Chúng tôi sẽ đọc trong vòng 5 ngày làm việc và trả lời bạn, dù kết quả thế nào. |
| an open role’s page | saved, but the CV didn’t go: We have your application, but your CV didn’t upload. Please email it to jobs@sol.pizza. | — | Chúng tôi đã nhận được hồ sơ, nhưng CV của bạn chưa tải lên được. Bạn vui lòng gửi CV tới jobs@sol.pizza. |
| an open role’s page | under a box that is needed and left empty: Please fill this in. | — | Bạn vui lòng điền mục này. |
| an open role’s page | under the box for past jobs, with nothing in it and no CV: Write a few lines, or attach your CV. | — | Bạn vui lòng viết vài dòng, hoặc đính kèm CV. |
| an open role’s page | under the box for a file, when the file is of another kind or too large: The CV needs to be a PDF, JPG or PNG, up to 5 MB. | — | CV cần là tệp PDF, JPG hoặc PNG, tối đa 5 MB. |
| an open role’s page | over the button, when the role closed while the form was open: Applications for this role have closed. | — | Vị trí này đã hết hạn nhận hồ sơ. |
| an open role’s page | over the button, when it wasn’t saved: Sorry, that didn’t go through. What you typed is still here: please try again, or email jobs@sol.pizza. | — | Rất tiếc, hồ sơ chưa được gửi đi. Những gì bạn đã nhập vẫn còn nguyên: bạn vui lòng thử lại, hoặc gửi email tới jobs@sol.pizza. |
| an open role’s page | on a preview of the site only, never on sol.pizza: This is a preview of the site: nothing was sent. | — | Đây là bản xem trước của trang web: chưa có gì được gửi đi. |
| an open role’s page | **new, not Arman’s:** under the phone box, when a number was typed that has fewer than 8 digits: Please give a phone number, with 8 digits or more. | — | Bạn vui lòng nhập số điện thoại, từ 8 chữ số trở lên. |
| an open role’s page | under the email box, when what was typed isn’t an address: the newsletter’s line, word for word (the section below): That doesn’t look like an email address. Please check it. | — | Địa chỉ email này có vẻ chưa đúng. Bạn vui lòng kiểm tra lại. |
| an open role’s page | **new, not Arman’s:** the ✕ at the top of the window, as a screen reader reads it, and the button under the thank-you: Close | — | Đóng |
| an open role’s page | **new, not Arman’s:** the label of a box that is off the page, which no person sees or hears and only a program fills in (the newsletter’s has the same): Leave this box empty | — | Vui lòng để trống ô này |

Where a role’s applications go to another address (the Restaurant Supervisor’s go to careers@sol.pizza), the two lines above that name jobs@sol.pizza name that address instead.

### Email as the other way: /jobs/ and the role pages

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | How to apply, the first sentence: Press Apply on the role you want and fill in the form, or email your CV to jobs@sol.pizza with the role in the subject line. (was: Email your CV to jobs@sol.pizza with the role in the subject line.) The rest is unchanged. | Gửi CV tới jobs@sol.pizza với tên vị trí ở dòng tiêu đề. | Bấm Ứng tuyển ở vị trí bạn muốn và điền biểu mẫu, hoặc gửi CV tới jobs@sol.pizza với tên vị trí ở dòng tiêu đề. |
| each role page | under the Apply buttons, the first words: Rather email? Send your CV to jobs@sol.pizza with the subject “Pizza Chef — [Your name]”. (was: No email app? …) | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Pizza Chef — [Tên của bạn]”. | Muốn gửi qua email? Gửi CV tới jobs@sol.pizza với tiêu đề “Pizza Chef — [Tên của bạn]”. |
| each role page | How to apply, the line before the list: Press **Apply** on this page and fill in the form, or send to jobs@sol.pizza with the subject line “Pizza Chef — [Your name]”: (was: Send to jobs@sol.pizza with the subject line …) | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Pizza Chef — [Tên của bạn]”, bao gồm: | Bấm **Ứng tuyển** trên trang này và điền biểu mẫu, hoặc gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Pizza Chef — [Tên của bạn]”, bao gồm: |

That last line changed the same way in all nine descriptions (`build/jobs/*.md`), the five sitting this round out too, each with its own subject and address.

### The applicants’ privacy notice: /privacy/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /privacy/ | the date under the title: Last updated 23 December 2026 (was 4 December 2026) | Cập nhật lần cuối: 04/12/2026 | Cập nhật lần cuối: 23/12/2026 |
| /privacy/ | “What we collect”, a new first row. Where it comes from: The application form on our careers pages. What it includes: Your name and phone number, your email address if you give it, when you can start, your answer to our question, what you tell us about the jobs you have done, and your CV if you attach one, which may contain your date of birth, address, education and work history. | — | Biểu mẫu ứng tuyển trên trang tuyển dụng của chúng tôi · Họ tên, số điện thoại, địa chỉ email nếu bạn cung cấp, thời điểm bạn có thể bắt đầu, câu trả lời cho câu hỏi của chúng tôi, những gì bạn kể về các công việc đã làm, và CV nếu bạn đính kèm, có thể chứa ngày sinh, địa chỉ, trình độ học vấn và quá trình làm việc. |
| /privacy/ | “Who sees it”, a new paragraph after the one on Meta: Cloudflare, which runs our website, stores what you send through the form on our careers pages. It does this for us, on servers that may be outside Vietnam. | — | Cloudflare, đơn vị vận hành máy chủ cho website của chúng tôi, lưu trữ những gì bạn gửi qua biểu mẫu trên trang tuyển dụng. Cloudflare làm việc này thay mặt chúng tôi, trên máy chủ có thể đặt ở ngoài Việt Nam. |
| /privacy/ | “How long we keep it”: … tell us, or tick the box in the form, and we will keep them for 12 months … (was: … tell us and we will keep them …) | … hãy cho chúng tôi biết và chúng tôi sẽ lưu trong 12 tháng rồi xóa. | … hãy cho chúng tôi biết, hoặc đánh dấu vào ô trong biểu mẫu, và chúng tôi sẽ lưu trong 12 tháng rồi xóa. |

### The applications’ page: /applications/ (staff only)

A page for the people who hire, like the back office’s pages: both languages in one page, with the EN / VI switch at the top. What an applicant typed is shown as they typed it, in whichever language.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /backoffice/ | a new tile: Applications · What people send through the Apply form on the careers pages. It has its own password. | — | Hồ sơ ứng tuyển · Hồ sơ gửi qua biểu mẫu Ứng tuyển trên trang tuyển dụng. Có mật khẩu riêng. |
| /applications/login/ | the browser tab and the description: Sign in — Sol applications · Sign in to read the applications sent to Sol. | — | Đăng nhập — Hồ sơ ứng tuyển của Sol · Đăng nhập để đọc hồ sơ ứng tuyển gửi tới Sol. |
| /applications/login/ | under the title: The applications are for the people who hire at Sol. The page has its own password: ask a manager. | — | Hồ sơ ứng tuyển dành cho những người phụ trách tuyển dụng của Sol. Trang có mật khẩu riêng: hãy hỏi quản lý. |
| /applications/login/ | the box’s label: Applications password | — | Mật khẩu hồ sơ ứng tuyển |
| /applications/ | the title and the line under it: Applications · What people sent through the Apply form on the careers pages, newest first. | — | Hồ sơ ứng tuyển · Những hồ sơ gửi qua biểu mẫu Ứng tuyển trên trang tuyển dụng, mới nhất ở trên. |
| /applications/ | the browser tab and the description: Applications — Sol · What people sent through the Apply form on Sol’s careers pages. | — | Hồ sơ ứng tuyển — Sol · Những hồ sơ gửi qua biểu mẫu Ứng tuyển trên trang tuyển dụng của Sol. |
| /applications/ | the count, with the two numbers filled in: 3 waiting for a reply, of 12. | — | 3 hồ sơ đang chờ trả lời, trên tổng số 12. |
| /applications/ | the choice of role, and its first entry: Role · All roles | — | Vị trí · Tất cả vị trí |
| /applications/ | once a role is chosen, the line over its button: Once this role is filled, or withdrawn, press the button: its applications are then deleted in 29 days, as the applicants’ privacy notice promises. The ones whose sender asked us to keep their details for 12 months stay until the day shown on each. | — | Khi vị trí này đã tuyển xong hoặc bị hủy, hãy bấm nút: các hồ sơ của vị trí sẽ được xóa sau 29 ngày, đúng như thông báo bảo mật dành cho ứng viên đã cam kết. Hồ sơ của những người muốn lưu thông tin trong 12 tháng vẫn được giữ đến ngày xóa ghi trên từng hồ sơ. |
| /applications/ | under it, while the role still takes applications on the site: This role is still open on the site, and the button covers only the applications that are here now. If more come in afterwards, press it again. | — | Vị trí này vẫn đang nhận hồ sơ trên trang web, và nút này chỉ áp dụng cho những hồ sơ đang có ở đây. Nếu sau đó có thêm hồ sơ, hãy bấm lại. |
| /applications/ | the button, and what it asks before it does anything: This role is filled · This role is filled? Its applications will be deleted in 29 days, except the ones kept for 12 months. | — | Vị trí này đã tuyển xong · Vị trí này đã tuyển xong? Các hồ sơ của vị trí sẽ bị xóa sau 29 ngày, trừ những hồ sơ được lưu 12 tháng. |
| /applications/ | under the button, afterwards, with the number and the day filled in: 4 of its applications will now be deleted on Thu, 21 Jan 2027. | — | 4 hồ sơ của vị trí sẽ được xóa vào Th 5, 21 thg 1, 2027. |
| /applications/ | or, when there was nothing to change, with the day filled in: Nothing changed: each of its applications already goes on Thu, 21 Jan 2027 or sooner, or is kept for 12 months. | — | Không có gì thay đổi: mọi hồ sơ của vị trí đều sẽ được xóa vào Th 5, 21 thg 1, 2027 hoặc sớm hơn, hoặc đang được lưu 12 tháng. |
| /applications/ | on each application, beside the name: Waiting for a reply · Replied | — | Đang chờ trả lời · Đã trả lời |
| /applications/ | the facts’ labels: Phone or Zalo (with two links, Call · Zalo) · Email · Can start · Applied on (The English page · The Vietnamese page) · Their answer · Jobs they’ve done · CV · To be deleted on | — | Điện thoại hoặc Zalo (Gọi · Zalo) · Email · Có thể bắt đầu · Ứng tuyển trên (Trang tiếng Anh · Trang tiếng Việt) · Câu trả lời · Công việc đã làm · CV · Sẽ xóa vào ngày |
| /applications/ | the CV: Download the CV (PDF, 340 KB) · Not uploaded yet · None | — | Tải CV (PDF, 340 KB) · Chưa được tải lên · Không có |
| /applications/ | **added on 24 December, new and waiting for Linh’s check:** the CV, where one was attached and never arrived (until now such a one read “None”, the same as for someone who attached nothing): Attached, but it didn’t arrive. Ask for it. | — | Có đính kèm nhưng chưa tải lên được. Hãy liên hệ để xin lại. |
| /applications/ | after the day it will be deleted, where the box was ticked: they asked us to keep their details for 12 months | — | người gửi muốn lưu thông tin trong 12 tháng |
| /applications/ | the two buttons on each, and what Delete asks first: Replied · Delete · Delete this application, and its CV? This can’t be undone. | — | Đã trả lời · Xóa · Xóa hồ sơ này cùng CV đính kèm? Không thể hoàn tác. |
| /applications/ | under the list, when there are more: Show older applications | — | Xem các hồ sơ cũ hơn |
| /applications/ | when there are none: No applications here yet. | — | Chưa có hồ sơ nào ở đây. |
| /applications/ | when the list didn’t load: Couldn’t load the applications. Check the connection and reload the page. | — | Không tải được hồ sơ. Hãy kiểm tra kết nối và tải lại trang. |
| /applications/ | when a button didn’t work: That didn’t work, and nothing was changed. Check the connection and try again. | — | Chưa thực hiện được, và chưa có gì thay đổi. Hãy kiểm tra kết nối và thử lại. |
| /applications/ | when no answer came back at all, so the page can’t tell whether it was done (it then loads the list again): No answer came back, so that may or may not have been done. The list below is as it stands now. | — | Không nhận được phản hồi, nên thao tác có thể đã được thực hiện hoặc chưa. Danh sách bên dưới là tình trạng hiện tại. |
| /applications/ | when the sign-in has run out: You’ve been signed out. Sign in again. | — (as on the email list’s page) | Bạn đã bị đăng xuất. Đăng nhập lại. |
| /applications/ | when the page isn’t set up (a preview): The applications aren’t set up on this copy of the site. | — | Mục hồ sơ ứng tuyển chưa được thiết lập trên bản này của trang. |

**For Linh:** the dates and numbers on this page are written by the browser in the page’s language (“Th 5, 21 thg 1, 2027” in Chrome, “340 KB”), so their form can differ a little from one phone to another. The button, its question and the line over it all say “đã tuyển xong”, as a filled role’s own page and the applicants’ notice do.

## The newsletter is a form, and the list has a page of its own, 23 Dec 2026

“Sign up by email” used to open the guest’s email app, and many guests have none set up. It is a form now, in every footer and on the home page: one box for the email address, and the site says plainly whether the address was saved. The team reads the list on a new page behind its own password, `/newsletter-list/`.

**The form’s lines are Arman’s, word for word from his brief of 23 December.** **Everything else here is new and waits for Linh’s check**: the label of a box no guest sees or hears, the list’s page with its sign-in page and its tile (staff only), and the new and changed lines of the guest privacy notice, which is still a draft. Lines the new pages share with the back office’s are word for word the ones already there, and aren’t listed: “Nội bộ”, “Đăng nhập”, “Đăng xuất”, “Đang tải…”, the three lines about a wrong password, “Danh sách cần JavaScript. Hãy bật JavaScript trong cài đặt trình duyệt.”, “Không tải được danh sách. Hãy kiểm tra kết nối và tải lại trang.” and “Bạn đã bị đăng xuất. Đăng nhập lại.”

### The form: every footer, and the home page

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page (the footer); / (in the page) | the heading and the sentence under it are unchanged: News from Sol · Events, new dishes and the next Eclipse, by email, now and then. | Tin từ Sol · Sự kiện, món mới và Eclipse kế tiếp, thỉnh thoảng gửi qua email. | unchanged |
| every page; / | the box’s label: Your email address | — | Địa chỉ email của bạn |
| every page; / | the button: Sign up (was a link that opened an email: Sign up by email) | Đăng ký qua email | Đăng ký |
| every page; / | the button while the address is on its way: Sending… | — | Đang gửi… |
| every page; / | under the box, always: By signing up, you agree that Sol (Aurelian Company Limited) may email you this news. To stop, write to hello@sol.pizza. | — | Khi đăng ký, bạn đồng ý để Sol (Công ty TNHH Aurelian) gửi cho bạn những tin này qua email. Muốn ngừng nhận tin, hãy viết cho chúng tôi qua hello@sol.pizza. |
| every page; / | in place of the form, once the address is saved: Thank you. You’re on the list. | — | Cảm ơn bạn. Bạn đã có tên trong danh sách nhận tin của Sol. |
| every page; / | under the box, when what was typed isn’t an address (an accent in it, say): That doesn’t look like an email address. Please check it. | — | Địa chỉ email này có vẻ chưa đúng. Bạn vui lòng kiểm tra lại. |
| every page; / | under the box, when it wasn’t saved: Sorry, that didn’t go through, so you’re not on the list yet. Please try again, or write to hello@sol.pizza. | — | Rất tiếc, đăng ký của bạn chưa được gửi đi, nên bạn chưa có tên trong danh sách. Bạn vui lòng thử lại, hoặc viết cho chúng tôi qua hello@sol.pizza. |
| every page; / | under the box, after too many sign-ups from one connection: Sorry, too many sign-ups have come from this connection. Please try again tomorrow, or write to hello@sol.pizza. | — | Rất tiếc, đã có quá nhiều lượt đăng ký từ kết nối này. Bạn vui lòng thử lại vào ngày mai, hoặc viết cho chúng tôi qua hello@sol.pizza. |
| every page; / | on a preview of the site only, never on sol.pizza: This is a preview of the site: your address wasn’t saved. | — | Đây là bản xem trước của trang web: địa chỉ của bạn chưa được lưu. |
| every page; / | without JavaScript, in place of the form: To sign up, write to hello@sol.pizza. (The address opens the email the button used to, its words unchanged: “Vui lòng thêm địa chỉ email này vào danh sách nhận tin của Sol.”) | — | Để đăng ký, hãy viết cho chúng tôi qua hello@sol.pizza. |
| every page; / | **new, not Arman’s:** the label of a box that is off the page, which no guest sees or hears and only a program fills in: Leave this box empty | — | Vui lòng để trống ô này |

### The email list’s page: /newsletter-list/ (staff only)

A page for the people who send Sol’s emails, like the back office’s pages: both languages in one page, with the EN / VI switch at the top. This page writes “xóa”, as the purchase request does; the guest notice’s new line writes “xoá”, as that notice’s other two do.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /backoffice/ | a new tile: Email list · Everyone who signed up for News from Sol. It has its own password. | — | Danh sách nhận tin · Những người đã đăng ký nhận Tin từ Sol. Có mật khẩu riêng. |
| /newsletter-list/login/ | the browser tab and the description: Sign in — Sol email list · Sign in to Sol’s email list. | — | Đăng nhập — Danh sách nhận tin của Sol · Đăng nhập vào danh sách nhận tin của Sol. |
| /newsletter-list/login/ | under the title: The email list is for the people who send Sol’s news. It has its own password: ask a manager. | — | Danh sách nhận tin dành cho những người gửi tin của Sol. Trang có mật khẩu riêng: hãy hỏi quản lý. |
| /newsletter-list/login/ | the box’s label: Email list password | — | Mật khẩu danh sách nhận tin |
| /newsletter-list/login/ | under the button (as on the site’s own sign-in page): You stay signed in on this device for 30 days. | — | Bạn sẽ được giữ đăng nhập trên thiết bị này trong 30 ngày. |
| /newsletter-list/ | the title, the browser tab, and the line under the title (also the description): Email list; Email list — Sol · Everyone who signed up for News from Sol. | — | Danh sách nhận tin; Danh sách nhận tin — Sol · Những người đã đăng ký nhận Tin từ Sol. |
| /newsletter-list/ | the count, with the three numbers filled in: 1,284 on the list: 402 to write to in English, 882 in Vietnamese. | — | 1.284 địa chỉ trong danh sách: 402 nhận tin bằng tiếng Anh, 882 bằng tiếng Việt. |
| /newsletter-list/ | the link to the file: Download the list as a spreadsheet (CSV) | — | Tải danh sách về dạng bảng tính (CSV) |
| /newsletter-list/ | under it: The file has each address, its language, when it signed up (Hanoi time) and the page it signed up on. | — | Tệp gồm từng địa chỉ, ngôn ngữ, thời điểm đăng ký (giờ Hà Nội) và trang nơi họ đăng ký. |
| /newsletter-list/ | the heading of the box: Take addresses off, or add them | — | Gỡ hoặc thêm địa chỉ |
| /newsletter-list/ | under it: When someone asks to stop, take them off here. The list keeps the day they left for a year, then deletes it. Add only people who asked to be on the list. | — | Khi có người muốn ngừng nhận tin, hãy gỡ địa chỉ của họ ở đây. Danh sách giữ lại ngày gỡ trong một năm, rồi mới xóa hẳn. Chỉ thêm những người đã yêu cầu nhận tin. |
| /newsletter-list/ | the box’s label, and the line under the box: Email addresses · Paste them one to a line, or with commas or spaces between them: 500 at most in one go. | — | Địa chỉ email · Dán mỗi dòng một địa chỉ, hoặc cách nhau bằng dấu phẩy hay khoảng trắng: tối đa 500 địa chỉ mỗi lần. |
| /newsletter-list/ | the first button, and what it asks before it does anything: Take off the list · Take these addresses off the list? | — | Gỡ khỏi danh sách · Gỡ các địa chỉ này khỏi danh sách? |
| /newsletter-list/ | the choice over the second button: To add them: the language to write to them in · Vietnamese · English | — | Khi thêm: ngôn ngữ dùng để gửi tin cho họ · Tiếng Việt · Tiếng Anh |
| /newsletter-list/ | the second button: Add to the list | — | Thêm vào danh sách |
| /newsletter-list/ | under the buttons, when the box is empty: Paste at least one address. | — | Hãy dán ít nhất một địa chỉ. |
| /newsletter-list/ | when there are too many: That is more than 500 addresses. Paste fewer at a time. | — | Bạn đã dán hơn 500 địa chỉ. Hãy chia ra, mỗi lần tối đa 500. |
| /newsletter-list/ | when it didn’t work: Couldn’t change the list: nothing was changed. Check the connection and try again. | — | Chưa thay đổi được danh sách: chưa có gì thay đổi. Hãy kiểm tra kết nối và thử lại. |
| /newsletter-list/ | when no answer came back at all, so the page can’t tell whether the list changed: No answer came back, so the list may or may not have changed. Look at it below, then try again if it hasn’t. | — | Không nhận được phản hồi, nên danh sách có thể đã thay đổi hoặc chưa. Hãy xem danh sách bên dưới, rồi thử lại nếu chưa. |
| /newsletter-list/ | when the sign-in has run out: You’ve been signed out. Sign in in a new tab, then try again here. (as on the purchase request, but for its last words) | — | Bạn đã bị đăng xuất. Hãy đăng nhập ở một thẻ mới, rồi thử lại ở đây. |
| /newsletter-list/ | what happened to each address, a heading over each group: Taken off the list · Added to the list · Weren’t on the list · On the list already · Not email addresses we can take | — | Đã gỡ khỏi danh sách · Đã thêm vào danh sách · Vốn không có trong danh sách · Đã có sẵn trong danh sách · Không phải địa chỉ email hợp lệ |
| /newsletter-list/ | the heading over the latest sign-ups, and the line when there are none: The latest 50 · Nobody has signed up yet. | — | 50 địa chỉ mới nhất · Chưa có ai đăng ký. |
| /newsletter-list/ | on each sign-up, after its language (English · Vietnamese): added by the team, for an address the team added itself | — | Tiếng Anh · Tiếng Việt · do nhân viên thêm |
| /newsletter-list/ | when the list isn’t set up (a preview): The email list isn’t set up on this copy of the site. | — | Danh sách nhận tin chưa được thiết lập trên bản này của trang. |

**For Linh, two questions.** “Take off the list” is “Gỡ khỏi danh sách” here, and not “Xóa khỏi danh sách”: the address leaves the list, but its row stays for a year with the day it left, so nothing is deleted at that moment. “Xóa” is kept on this page for the one thing that is a deletion (“rồi mới xóa hẳn”). If “xóa” is what the team would say all the same, say so and the five lines change together. And the site spells that word two ways: “xoá” on the dough log, the cookie notice and the guest notice, “xóa” on the purchase request, the applicants’ notice and the two new staff pages. Each page is the same all through. One spelling for the whole site?

### The guest privacy notice: /privacy/guests/ (a draft for the lawyer, not on sol.pizza)

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /privacy/guests/ | “What we keep, and why”, the row “You sign up for news”, what: Your email address, the page you signed up on, its language, and the day and time you signed up (was: Your email address, and the day you asked) | Địa chỉ email, và ngày bạn đăng ký | Địa chỉ email, trang nơi bạn đăng ký, ngôn ngữ của trang đó, và ngày giờ bạn đăng ký |
| /privacy/guests/ | the same row, why: To send you news from Sol now and then, in your language, until you ask us to stop (“in your language” is new) | Để thỉnh thoảng gửi tin từ Sol, cho đến khi bạn yêu cầu dừng | Để thỉnh thoảng gửi tin từ Sol bằng ngôn ngữ của bạn, cho đến khi bạn yêu cầu dừng |
| /privacy/guests/ | a new row under it: You send the sign-up form · The internet address of the connection it came from, and the time · To limit how many sign-ups one connection can send, so that the form isn’t misused | — | Bạn gửi biểu mẫu đăng ký · Địa chỉ internet của kết nối đã gửi biểu mẫu, và thời điểm gửi · Để giới hạn số lượt đăng ký từ một kết nối, tránh việc biểu mẫu bị lạm dụng |
| /privacy/guests/ | “Who handles it for us”: Cloudflare: serves this website, and stores our email list (was: Cloudflare: serves this website) | Cloudflare: vận hành máy chủ cho trang web này | Cloudflare: vận hành máy chủ cho trang web này, và lưu trữ danh sách nhận tin của chúng tôi |
| /privacy/guests/ | “How long we keep it”: News by email: until you ask us to stop. We then keep, for one year, a record that you signed up and of the day you left, and delete it after that (was: News by email: until you ask us to stop) | Tin qua email: cho đến khi bạn yêu cầu dừng | Tin qua email: cho đến khi bạn yêu cầu dừng. Sau đó, trong một năm, chúng tôi vẫn lưu thông tin về việc bạn đã đăng ký và ngày bạn ngừng nhận tin, rồi xoá |
| /privacy/guests/ | a new line under it: The internet address a sign-up came from: one day | — | Địa chỉ internet của kết nối đã gửi biểu mẫu đăng ký: một ngày |
| /privacy/guests/ | the date under the title: Last updated 23 December 2026 (was 16 December 2026) | Cập nhật lần cuối: 16/12/2026 | Cập nhật lần cuối: 23/12/2026 |

## Hiring round 5: the jobs pages match the ads, 22 Dec 2026

The hiring ads that went live on 22 December offer four roles, all in the kitchen, and the jobs pages now say what they say: the Sous Chef, open until it’s filled; the Pizza Chef and the Commis, whose dates move to Tuesday 29 December; and the Line Cook, whose November page is back, now for the hot line. The Steward and the Waiter / Waitress sit this round out. There is one bonus, not two: the 13-month bonus is the Tết bonus, in every role. The home page has a new section, “Bạn muốn làm việc cùng Sol?”.

**Two of these lines are Linh’s**, from the Marketing chat on 22 December: “khu vực làm bánh luôn sạch sẽ” (the Pizza Chef’s card and page) and “dẫn dắt line” (the Sous Chef’s card). They are marked below, and every other “trạm” and “line” on those pages stays as it was. **All the rest is new, and waits for her check.** In an English cell, “was” is what the site said until now, and “November” is what the Line Cook’s page said when it was last up.

### The round, and the home page

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| / | a new section, after About Sol and before the newsletter, only while a role is open: Want to work with us? | — | Bạn muốn làm việc cùng Sol? |
| / | the line under it: We’re hiring for the kitchen, and every application gets a reply. | — | Bếp của chúng tôi đang tuyển người, và mọi hồ sơ đều được phản hồi. |
| / | its button, to `/vi/jobs/`: See open roles | — (word for word the button under “Build it with us”, on `/vi/about/`) | Xem vị trí tuyển dụng |
| /jobs/ | the line under the title: We’re hiring now for our kitchen, and every application gets a reply. (was: We’re hiring now for our opening, in the kitchen and on the floor, and every application gets a reply.) | Chúng tôi sắp khai trương. Bếp và khu phục vụ đang tuyển ngay bây giờ, và mọi hồ sơ đều nhận được phản hồi. | Bếp của chúng tôi đang tuyển ngay bây giờ, và mọi hồ sơ đều nhận được phản hồi. |
| /jobs/ | meta description: We’re hiring our opening team for the kitchen. Every application gets a reply. (was: We’re hiring our opening team for the floor and the kitchen. …) | Chúng tôi đang tuyển đội ngũ khai trương cho khu phục vụ và bếp. Mọi hồ sơ đều được phản hồi. | Chúng tôi đang tuyển đội ngũ khai trương cho bếp. Mọi hồ sơ đều được phản hồi. |
| /about/ | “Build it with us”, the first sentence: We’re hiring for the kitchen before we open. (was: We’re hiring for the kitchen and the floor before we open.) | Chúng tôi đang tuyển cho cả bếp và khu phục vụ trước ngày khai trương. | Chúng tôi đang tuyển cho bếp trước ngày khai trương. |
| /jobs/ | the Pizza Chef’s and the Commis’s cards, the dates: Applications close Tue 29 Dec · Start immediately (was: Applications close Sun 20 Dec · …) | Hạn nộp: Chủ nhật 20/12 · Bắt đầu: đi làm ngay | Hạn nộp: thứ Ba 29/12 · Bắt đầu: đi làm ngay |
| /jobs/ | the Sous Chef’s card, the dates: Open until filled · Start flexible, before or after Tết (was: Applications close Sun 20 Dec · Start immediately) | Hạn nộp: Chủ nhật 20/12 · Bắt đầu: đi làm ngay | Nhận hồ sơ đến khi tuyển được người · Bắt đầu: linh hoạt, trước hoặc sau Tết |
| /jobs/ | **Linh’s, 22 December:** the Sous Chef’s card. The English is unchanged: Run the kitchen day to day: the dough, the oven and the line, with the owner in English and the team in Vietnamese. | Điều hành bếp hằng ngày: bột, lò và line, làm việc với chủ nhà hàng bằng tiếng Anh và với đội bếp bằng tiếng Việt. | Điều hành bếp hằng ngày: bột, lò và **dẫn dắt** line, làm việc với chủ nhà hàng bằng tiếng Anh và với đội bếp bằng tiếng Việt. |
| /jobs/ | **Linh’s, 22 December:** the Pizza Chef’s card. The English is unchanged: Run the oven: dough, stretch, bake, and a station that stays clean and consistent all night. | Phụ trách lò nướng: làm bột, kéo bột, nướng bánh, và một trạm luôn sạch sẽ, ổn định suốt cả buổi tối. | Phụ trách lò nướng: làm bột, kéo bột, nướng bánh, và **khu vực làm bánh** luôn sạch sẽ, ổn định suốt cả buổi tối. |
| /jobs/ | under “Not open right now”, now first in the list: Steward · Kitchen, Waiter / Waitress · Front of house (the titles their cards had) | — (as the cards’ titles) | Nhân viên rửa bát & vệ sinh bếp (Steward) · Bếp, Phục vụ nhà hàng (Waiter / Waitress) · Bộ phận phục vụ |
| /jobs/ | What you get, in any role: A 13-month (Tết) bonus according to company policy, and a salary review every year based on performance. (was: A 13th-month bonus based on company KPIs in every role except the Sous Chef, and a salary review … , and a line of its own: Tết bonus according to company policy.) | Thưởng tháng 13 theo KPI công ty ở mọi vị trí trừ Bếp phó, và xét tăng lương hàng năm theo hiệu quả công việc. · Thưởng Tết theo chính sách công ty. | Thưởng tháng 13 (thưởng Tết) theo chính sách công ty, và xét tăng lương hàng năm theo hiệu quả công việc. |
| /jobs/, role pages | the closed note, from 23:59 on 29 December, for the Pizza Chef, the Line Cook and the Commis: Applications for this round closed on Tuesday 29 December. Thank you to everyone who applied. (was: … Sunday 20 December. …) | Đợt tuyển dụng này đã đóng vào Chủ nhật 20/12/2026. Cảm ơn tất cả các bạn đã ứng tuyển. | Đợt tuyển dụng này đã đóng vào thứ Ba 29/12/2026. Cảm ơn tất cả các bạn đã ứng tuyển. |
| /jobs/pizza-chef/, /jobs/commis/ | meta description and share text, the end: Applications close 29 December 2026. (was: … 20 December 2026.) | Hạn nộp 20/12/2026. | Hạn nộp 29/12/2026. |

### The role pages

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/pizza-chef/ | **Linh’s, 22 December:** the bold opening line. The English is unchanged: You run the oven. Dough, stretch, bake, and a station that stays clean and consistent all night. | Bạn phụ trách lò nướng. Làm bột, kéo bột, nướng bánh, và một trạm luôn sạch sẽ, ổn định suốt cả buổi tối. | Bạn phụ trách lò nướng. Làm bột, kéo bột, nướng bánh, và **khu vực làm bánh** luôn sạch sẽ, ổn định suốt cả buổi tối. |
| /jobs/pizza-chef/, /jobs/commis/ | fact: Applications close · Tuesday 29 December 2026 (was: Sunday 20 December 2026) | Hạn nộp hồ sơ · Chủ nhật 20/12/2026 | Hạn nộp hồ sơ · Thứ Ba 29/12/2026 |
| /jobs/pizza-chef/, /jobs/commis/ | How to apply, the first sentence: Applications close Tuesday 29 December 2026. (was: … Sunday 20 December 2026.) The rest is unchanged. | Hạn chót nhận hồ sơ: Chủ nhật, ngày 20 tháng 12 năm 2026. | Hạn chót nhận hồ sơ: thứ Ba, ngày 29 tháng 12 năm 2026. |
| /jobs/sous-chef/ | fact: Applications close · When the role is filled (was: Sunday 20 December 2026) | Hạn nộp hồ sơ · Chủ nhật 20/12/2026 | Hạn nộp hồ sơ · Đến khi tuyển được người |
| /jobs/sous-chef/ | fact: Start · Flexible, before or after Tết. The exact date is in your offer letter. (was: Immediately. …) | Ngày bắt đầu · Đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. | Ngày bắt đầu · Linh hoạt, trước hoặc sau Tết. Ngày cụ thể ghi trong thư mời nhận việc. |
| /jobs/sous-chef/ | The role in short, the last sentence: You shape the pizza programme with us rather than inheriting one. (was: Joining now means joining before we open the new space, shaping the pizza programme rather than inheriting one.) | Gia nhập lúc này nghĩa là bạn tham gia trước khi không gian mới khai trương, cùng định hình chương trình pizza thay vì tiếp quản một chương trình có sẵn. | Bạn cùng chúng tôi định hình chương trình pizza thay vì tiếp quản một chương trình có sẵn. |
| /jobs/sous-chef/ | How to apply, the first two sentences: We take applications until the role is filled. Start: flexible, before or after Tết. (was: Applications close Sunday 20 December 2026. Start: immediately.) The rest is unchanged. | Hạn chót nhận hồ sơ: Chủ nhật, ngày 20 tháng 12 năm 2026. Bắt đầu: đi làm ngay. | Chúng tôi nhận hồ sơ đến khi tuyển được người. Bắt đầu: linh hoạt, trước hoặc sau Tết. |
| /jobs/sous-chef/ | meta description and share text: the closing date goes, as there is none (was, at the end: Applications close 20 December 2026.) | Hạn nộp 20/12/2026. | — |
| /jobs/sous-chef/ | the pay, the bonus: **13-month (Tết) bonus** according to company policy. (was: **Tết bonus** according to company policy.) | **Thưởng Tết** theo chính sách công ty. | **Thưởng tháng 13 (thưởng Tết)** theo chính sách công ty. |
| /jobs/pizza-chef/, /jobs/commis/, and the Steward’s and the Waiter’s descriptions (off the site) | the pay, the bonus, one line where there were two: 13-month (Tết) bonus according to company policy. (was: 13-month bonus according to company KPIs. · Tết bonus according to company policy.) | Thưởng tháng 13 dựa theo chỉ số KPI của công ty. · Thưởng Tết theo chính sách công ty. | Thưởng tháng 13 (thưởng Tết) theo chính sách công ty. |
| the Host’s, the Bartender’s and the Restaurant Supervisor’s descriptions (off the site) | the pay, the bonus: 13-month (Tết) bonus according to company policy. (was: 13-month bonus according to company KPIs.) | Thưởng tháng 13 dựa theo chỉ số KPI của công ty. | Thưởng tháng 13 (thưởng Tết) theo chính sách công ty. |

### The Line Cook’s page

`/vi/jobs/line-cook/`, from November’s description (`build/jobs/line-cook.md`). Only the lines that changed are here: the other 67 lines of the description are word for word November’s, which you have already reviewed (“Hiring round 2” and “Jobs: the opening team”, below). “Bếp trưởng” is “Bếp phó” throughout, as no role names a Head Chef now. Old VI is November’s line.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | the card: Openings: 1 · Line Cook · Run the hot line: the prep, the mise en place and every plate, cooked to the recipe card. · Pay 11,000,000–14,000,000 VND gross a month (the line under it, as on every card) · Applications close Tue 29 Dec · Start immediately. (November: Openings: 2 · Run a station on our line: the prep, the mise en place and every plate, cooked to the recipe card. · Base salary 8,000,000–10,000,000 VND gross a month) | Số lượng: 2 · Đầu bếp (Line Cook) · Phụ trách một trạm trên line: sơ chế, mise en place và từng đĩa, nấu đúng thẻ công thức. · Lương cơ bản 8.000.000 – 10.000.000 VNĐ gross/tháng | Số lượng: 1 · Line Cook (Nhân viên bếp nóng) · Phụ trách bếp nóng: sơ chế, mise en place và từng đĩa ra khỏi bếp, nấu đúng thẻ công thức. · Thu nhập 11.000.000 – 14.000.000 VNĐ gross/tháng · Hạn nộp: thứ Ba 29/12 · Bắt đầu: đi làm ngay |
| /jobs/ | the Vietnamese title under the English one, on the English page | Đầu bếp | Nhân viên bếp nóng |
| /jobs/ | the card’s links, for screen readers only: Read the role: Line Cook · Apply: Line Cook | Xem mô tả công việc: Đầu bếp (Line Cook) · Ứng tuyển: Đầu bếp (Line Cook) | Xem mô tả công việc: Line Cook (Nhân viên bếp nóng) · Ứng tuyển: Line Cook (Nhân viên bếp nóng) |
| /jobs/line-cook/ | page title: Line Cook — Sol, Tây Hồ | Đầu bếp (Line Cook) — Sol, Tây Hồ | Line Cook (Nhân viên bếp nóng) — Sol, Tây Hồ |
| /jobs/line-cook/ | meta description: Line Cook at Sol, Tây Hồ, Hanoi: pay 11–14 million VND a month + service charge and tips (est. 2–4 million). Applications close 29 December 2026. | the same sentence, with November’s title, pay and date | Tuyển Line Cook (Nhân viên bếp nóng) tại Sol, Tây Hồ, Hà Nội. Thu nhập 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 29/12/2026. |
| /jobs/line-cook/ | share text (Vietnamese only) | the same, with November’s pay and date | Tuyển Line Cook — Sol, Tây Hồ · Thu nhập 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 29/12/2026. |
| /jobs/line-cook/ | the facts the build adds: Service charge & tips · Est. 2,000,000 – 4,000,000 VND per month, starting once we open (unchanged) · Typical monthly total · 13,000,000 – 18,000,000 VND (November: 10,000,000 – 14,000,000 VND) | Tổng thu nhập hằng tháng (ước tính) · 10.000.000 – 14.000.000 VNĐ | Tổng thu nhập hằng tháng (ước tính) · 13.000.000 – 18.000.000 VNĐ |
| /jobs/line-cook/ | under the Apply buttons: No email app? Send your CV to jobs@sol.pizza with the subject “Line Cook — [Your name]”. | unchanged since November | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Line Cook — [Tên của bạn]”. |

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/line-cook/ | title: Line Cook | Đầu bếp (Line Cook) | Line Cook (Nhân viên bếp nóng) |
| /jobs/line-cook/ | fact: Reports to · Sous Chef (November: Reports to · Head Chef) — word for word in the Pizza Chef’s description | Báo cáo cho · Bếp trưởng | Báo cáo cho · Bếp phó |
| /jobs/line-cook/ | fact: Openings · 1 (November: Openings · 2) | Số lượng tuyển · 2 | Số lượng tuyển · 1 |
| /jobs/line-cook/ | fact: Pay · 11,000,000 – 14,000,000 VND gross per month, set on experience (November: Base salary · 8,000,000 – 10,000,000 VND gross per month, set on experience) — word for word in the Pizza Chef’s description | Lương cơ bản · 8.000.000 – 10.000.000 VNĐ gross/tháng, tùy kinh nghiệm | Thu nhập · 11.000.000 – 14.000.000 VNĐ gross/tháng, tùy kinh nghiệm |
| /jobs/line-cook/ | fact: Applications close · Tuesday 29 December 2026 (November: Applications close · Saturday 14 November 2026) — word for word in the Pizza Chef’s description | Hạn nộp hồ sơ · Thứ Bảy 14/11/2026 | Hạn nộp hồ sơ · Thứ Ba 29/12/2026 |
| /jobs/line-cook/ | fact: Start · Immediately. The exact date is in your offer letter. (November: Start · Late November 2026 — the exact date is in your offer letter) — word for word in the Pizza Chef’s description | Ngày bắt đầu · Cuối tháng 11/2026 — ngày chính xác được ghi trong thư mời nhận việc | Ngày bắt đầu · Đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. |
| /jobs/line-cook/ | **Run Sol’s hot line: the prep, the mise en place and every plate that leaves it, cooked to the recipe card from the first ticket to the last.** (November: **Run a station on Sol’s line: the prep, the mise en place and every plate that leaves it, cooked to the recipe card from the first ticket to the last.**) | **Phụ trách một trạm trên line của Sol: sơ chế, mise en place và từng đĩa ra khỏi trạm, nấu đúng thẻ công thức từ order đầu tiên đến order cuối cùng.** | **Phụ trách bếp nóng của Sol: sơ chế, mise en place và từng đĩa ra khỏi bếp, nấu đúng thẻ công thức từ order đầu tiên đến order cuối cùng.** |
| /jobs/line-cook/ | You cook on our hot line under the Sous Chef. We are hiring one. Joining now means joining before we open: you cook the test services, learn the recipe cards with us, and your station’s prep list and set-up are built with you. (November: You cook a station on our line — hot or cold — under the Head Chef and the Sous Chef. We are hiring two, and both of you will learn more than one station, so the line never depends on one person being in. Joining now means joining before we open: you cook the test services, learn the recipe cards with us, and your station’s prep list and set-up are built with you.) | Bạn đứng một trạm trên line của chúng tôi — bếp nóng hoặc bếp lạnh — dưới sự điều hành của Bếp trưởng và Bếp phó. Chúng tôi tuyển hai người, và cả hai sẽ học nhiều hơn một trạm để line không bao giờ phụ thuộc vào một người. Gia nhập lúc này nghĩa là bạn tham gia trước khi nhà hàng khai trương: bạn nấu các ca chạy thử, học thẻ công thức cùng chúng tôi, và danh sách sơ chế cũng như cách set up trạm của bạn sẽ được xây dựng cùng bạn. | Bạn đứng bếp nóng của chúng tôi dưới sự điều hành của Bếp phó. Chúng tôi tuyển một người. Gia nhập lúc này nghĩa là bạn tham gia trước khi nhà hàng khai trương: bạn nấu các ca chạy thử, học thẻ công thức cùng chúng tôi, và danh sách sơ chế cũng như cách set up trạm của bạn sẽ được xây dựng cùng bạn. |
| /jobs/line-cook/ | Taste as you go, and tell the Sous Chef when something is off before it goes out. (November: Taste as you go, and tell the Sous Chef or Head Chef when something is off before it goes out.) | Nếm trong khi nấu, và báo Bếp phó hoặc Bếp trưởng khi có gì chưa đúng trước khi món được mang ra. | Nếm trong khi nấu, và báo Bếp phó khi có gì chưa đúng trước khi món được mang ra. |
| /jobs/line-cook/ | Learn a second station, so the kitchen never depends on one person being in. (November: Learn a second station and cover it on your partner’s day off.) | Học thêm một trạm thứ hai và đứng thay vào ngày nghỉ của đồng nghiệp. | Học thêm một trạm thứ hai để bếp không bao giờ phụ thuộc vào một người. |
| /jobs/line-cook/ | **Days 1–30.** You can set up and cook your station alone to the recipe cards, signed off by the Sous Chef. You have cooked through our test services, pre-opening nights and training week, and your station’s temperature logs and labels are complete every shift. (November: **Days 1–30.** You can set up and cook your station alone to the recipe cards, signed off by the Head Chef. You have cooked through our test services, pre-opening nights and training week, and your station’s temperature logs and labels are complete every shift.) | **Ngày 1–30.** Bạn có thể tự set up và nấu trạm của mình đúng thẻ công thức, được Bếp trưởng xác nhận. Bạn đã nấu qua các ca chạy thử, các buổi tối trước khai trương và tuần đào tạo; nhật ký nhiệt độ và nhãn tại trạm luôn đầy đủ trong mọi ca. | **Ngày 1–30.** Bạn có thể tự set up và nấu trạm của mình đúng thẻ công thức, được Bếp phó xác nhận. Bạn đã nấu qua các ca chạy thử, các buổi tối trước khai trương và tuần đào tạo; nhật ký nhiệt độ và nhãn tại trạm luôn đầy đủ trong mọi ca. |
| /jobs/line-cook/ | **Ticket time:** your station’s ticket times in peak service, tracked weekly against the Sous Chef’s target. (November: **Ticket time:** your station’s ticket times in peak service, tracked weekly against the Head Chef’s target.) | **Thời gian ra món:** thời gian ra món của trạm trong giờ cao điểm, theo dõi hằng tuần so với mục tiêu của Bếp trưởng. | **Thời gian ra món:** thời gian ra món của trạm trong giờ cao điểm, theo dõi hằng tuần so với mục tiêu của Bếp phó. |
| /jobs/line-cook/ | Has worked a hot station in a Western kitchen. (November: At least a year on the line of a busy restaurant or hotel kitchen, cooking to order on a hot or cold station.) | Ít nhất một năm đứng line tại nhà hàng hoặc bếp khách sạn đông khách, nấu theo order ở bếp nóng hoặc bếp lạnh. | Đã từng đứng bếp nóng ở bếp Âu. |
| /jobs/line-cook/ | Able to start immediately. (November: Able to start in late November 2026.) — word for word in the Pizza Chef’s description | Có thể bắt đầu đi làm từ cuối tháng 11/2026. | Có thể đi làm ngay. |
| /jobs/line-cook/ | Italian kitchen experience, including pasta. (November: Italian or Western kitchen experience, including pasta.) | Kinh nghiệm bếp Ý hoặc bếp Âu, bao gồm làm pasta. | Kinh nghiệm bếp Ý, bao gồm làm pasta. |
| /jobs/line-cook/ | **Pay:** 11,000,000 – 14,000,000 VND gross per month, set on experience. (November: **Base salary:** 8,000,000 – 10,000,000 VND gross per month, set on experience.) — word for word in the Pizza Chef’s description | **Lương cơ bản:** 8.000.000 – 10.000.000 VNĐ gross/tháng, tùy kinh nghiệm. | **Thu nhập:** 11.000.000 – 14.000.000 VNĐ gross/tháng, tùy kinh nghiệm. |
| /jobs/line-cook/ | **Typical monthly total:** 13,000,000 – 18,000,000 VND once the estimated service charge share is included. (November: **Typical monthly total:** 10,000,000 – 14,000,000 VND once the estimated service charge share is included.) — word for word in the Pizza Chef’s description | **Tổng thu nhập hằng tháng (ước tính):** 10.000.000 – 14.000.000 VNĐ (đã bao gồm phần phí phục vụ dự kiến). | **Tổng thu nhập hằng tháng (ước tính):** 13.000.000 – 18.000.000 VNĐ (đã bao gồm phần phí phục vụ dự kiến). |
| /jobs/line-cook/ | 13-month (Tết) bonus according to company policy. (November: 13-month bonus according to company KPIs.) — word for word in the Pizza Chef’s description | Thưởng tháng 13 dựa theo chỉ số KPI của công ty. | Thưởng tháng 13 (thưởng Tết) theo chính sách công ty. |
| /jobs/line-cook/ | **Probation:** 60 days at 85% of pay. (November: **Probation:** 60 days at 85% of base salary.) — word for word in the Pizza Chef’s description | **Thử việc:** 60 ngày, hưởng 85% lương cơ bản. | **Thử việc:** 60 ngày, hưởng 85% thu nhập. |
| /jobs/line-cook/ | Applications close Tuesday 29 December 2026. Start: immediately. The exact date is in your offer letter. Please don’t hand in your notice at your current job until you have it. (November: Applications close Saturday 14 November 2026. We expect you to start in late November 2026. The restaurant is finishing its fit-out, so the exact date will be in your offer letter. Please don’t hand in your notice at your current job until you have it.) — word for word in the Pizza Chef’s description | Hạn chót nhận hồ sơ: thứ Bảy, ngày 14 tháng 11 năm 2026. Dự kiến bạn sẽ bắt đầu đi làm từ cuối tháng 11/2026. Nhà hàng đang hoàn thiện những hạng mục cuối, nên ngày bắt đầu chính xác sẽ được ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. | Hạn chót nhận hồ sơ: thứ Ba, ngày 29 tháng 12 năm 2026. Bắt đầu: đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/line-cook/ | Your answer, in Vietnamese or English, to this question: Which hot station are you strongest on (sauté, grill, pasta…)? On your busiest night, roughly how many dishes came off it? (November: Two or three sentences on the station you know best: which station, roughly how many covers on a busy night, and the first three things on your prep list.) | Đoạn ngắn (2–3 câu) về trạm bạn giỏi nhất: trạm nào, một tối đông khách có khoảng bao nhiêu khách, và ba việc đầu tiên trong danh sách sơ chế của bạn. | Câu trả lời của bạn, bằng tiếng Việt hoặc tiếng Anh, cho câu hỏi: Bạn đứng vững nhất station nào ở bếp nóng (sauté, grill, pasta…)? Đêm đông nhất, station đó ra khoảng bao nhiêu món? |
| /jobs/line-cook/ | Call or Zalo: 0866 161 600. — word for word in the Pizza Chef’s description | — | Gọi hoặc Zalo: 0866 161 600. |
| /jobs/line-cook/ | Application review within 5 working days → 30-minute conversation at Sol → paid trial shift in our kitchen → offer. We reply to every applicant. (November: Application review within 5 working days → 30-minute conversation with the Head Chef → paid trial shift in our kitchen → offer. We reply to every applicant.) — word for word in the Pizza Chef’s description | Xét duyệt hồ sơ trong vòng 5 ngày làm việc → Trao đổi 30 phút với Bếp trưởng → Buổi làm thử (trial shift) có trả lương tại bếp của chúng tôi → Đưa ra đề nghị tuyển dụng. Chúng tôi phản hồi tất cả các ứng viên. | Xét duyệt hồ sơ trong vòng 5 ngày làm việc → Trao đổi 30 phút tại Sol → Buổi làm thử (trial shift) có trả lương tại bếp của chúng tôi → Đưa ra đề nghị tuyển dụng. Chúng tôi phản hồi tất cả các ứng viên. |

### Off the site this round

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | the Steward’s card: its line (Keep the kitchen running clean: the dish station, the pots, the cleaning schedule and the bins. We train you.) and its pay | Giữ cho bếp luôn sạch và vận hành trơn tru: khu rửa bát, xoong nồi, lịch vệ sinh và rác thải. Chúng tôi đào tạo bạn. · Thu nhập 6.500.000 – 7.500.000 VNĐ gross/tháng | — (the title stays, under “Hiện chưa tuyển”) |
| /jobs/ | the Waiter / Waitress’s card: its line (Own your section from the first greeting to the goodbye: know the menu, take accurate orders and look after every table.) and its pay | Phụ trách khu vực của bạn từ lời chào đầu tiên đến lúc tiễn khách: nắm vững thực đơn, nhận order chính xác và chăm sóc từng bàn. · Thu nhập 7.000.000 – 9.000.000 VNĐ gross/tháng | — (the title stays, under “Hiện chưa tuyển”) |
| /jobs/ | the group of cards after Kitchen: Front of house (no role in it is listed, so the heading isn’t shown) | Bộ phận phục vụ | — (the words stay in the list under “Hiện chưa tuyển”) |
| /jobs/steward/, /jobs/waiter/ | the two role pages, whole. Their addresses, and the Kitchen Porter’s and the Server’s before them, now open `/jobs/`, and `/vi/jobs/` in Vietnamese | every Vietnamese line on `/vi/jobs/steward/` and `/vi/jobs/waiter/`, as listed under round 4 and the earlier rounds | — |

Their descriptions stay in `build/jobs/` for a later round, unchanged but for the bonus line above.

Questions for Linh:

1. **“Line Cook (Nhân viên bếp nóng)”** for the title. November’s was “Đầu bếp (Line Cook)”. Is it what a cook in Hanoi would look for?
2. **“station”** is left in English in the Line Cook’s question (“Bạn đứng vững nhất station nào ở bếp nóng (sauté, grill, pasta…)?”), while the rest of the page says “trạm”. Keep it, or “trạm” there too?
3. **“Nhận hồ sơ đến khi tuyển được người”** on the Sous Chef’s card, for “Open until filled”, and **“Đến khi tuyển được người”** in its facts. Do they read right?

## Reservations: the ways to reach us in one place (18 Dec 2026)

On the booking page (`/vi/booking/`) the phone number, Zalo, WhatsApp, Messenger, the email address and Instagram are now in one place: a new section, **Liên hệ** (the word the footer already uses), between Giao hàng and Ghé thăm, at `/vi/booking/#contact`. Its rows are the ones that were under “Các cách liên hệ khác”, word for word. The lines further up that gave the number or a list of apps now say “liên hệ với chúng tôi”, a link to that section. Giao hàng keeps its sentence, without the row of links under it.

### New and changed

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /booking/ | a new section, after Delivery and before Visit, its heading: Contact us. Under it, the rows that were under “Other ways to reach us”, unchanged | — | Liên hệ |
| /booking/ | under the booking form: Trouble with the booking form? Contact us. (was: Trouble with the booking form? +84 866 161 600 · Zalo · WhatsApp · Messenger.) “Contact us” is a link to the new section, here and in the two lines below | Không đặt được qua biểu mẫu? +84 866 161 600 · Zalo · WhatsApp · Messenger. | Không đặt được qua biểu mẫu? Hãy liên hệ với chúng tôi. |
| /booking/ | under the booking form: Eight or more? Contact us. (was: Eight or more? Call us on +84 866 161 600.) | Nhóm từ tám khách trở lên? Hãy gọi cho chúng tôi qua số +84 866 161 600. | Nhóm từ tám khách trở lên? Hãy liên hệ với chúng tôi. |
| /booking/ | Groups and private dining, the line under the heading: For groups of eight or more and private dining, please contact us. (was: … please call our hotline, +84 866 161 600.) | Với nhóm từ tám khách trở lên hoặc tiệc riêng, vui lòng gọi hotline +84 866 161 600. | Với nhóm từ tám khách trở lên hoặc tiệc riêng, vui lòng liên hệ với chúng tôi. |

### No longer on the site

| Page | English | Old VI |
| --- | --- | --- |
| /booking/ | the heading under the booking box: Other ways to reach us (its rows are under Contact us now) | Các cách liên hệ khác |
| /booking/ | Delivery, the row of links under its sentence: +84 866 161 600 · Zalo · WhatsApp · Messenger · Instagram | the same |

### Questions for Linh

1. **“liên hệ với chúng tôi”** is the link in all three lines: after “Hãy” in the two under the booking form, after “vui lòng” in yours under Nhóm đông và tiệc riêng. All three are mine. Change any freely.
2. **“Liên hệ”** for the new section’s heading, as in the footer, where the English is “Talk to us”; here it is “Contact us”. Say if the section should have a longer heading of its own.
3. Question 2 of 16 December, on “Hãy gọi cho chúng tôi qua số…”, no longer applies: that line is gone.

## Website review: Linh’s and Quoc Anh’s summary (16 Dec 2026)

The second pass on the website review, from Linh’s and Quoc Anh’s summary of it. The header has three tabs: Thực đơn, **Giới thiệu** (back, with the word it always had) and Đặt chỗ. Tuyển dụng leaves the header and stays in the footer, whose list now starts with the same three, in the same order. Zalo, WhatsApp and Facebook are in: their names are the same in both languages, so the only Vietnamese that changes with them is the phone bar's button.

On the booking page (`/vi/booking/`) a group starts at **tám khách**, not ten, and books by phone: the form to send the team an enquiry is gone, and your sentence over it stays without its last part. No line on the page sends an email any more; the address is still there, under “Các cách liên hệ khác”.

**Ghé thăm** moves from the end of the home page to the end of the booking page (`/vi/booking/#visit`), word for word: its title and first line, Giờ mở cửa with Thứ Hai: Đóng cửa and “Từ ngày chúng tôi khai trương.”, Địa chỉ with Mở trong Google Maps and Chỉ đường, and the questions still waiting under Thông tin hữu ích. Its third column, Liên hệ, goes: the same links are higher up that page. The home page ends with the newsletter. On the booking page, between Nhóm đông và tiệc riêng and Ghé thăm, is a new section on **delivery**, whose Vietnamese is mine (below).

### New and changed

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page | header tab and the phone’s menu: About (back: it was a tab until the review’s first pass) | — | Giới thiệu |
| every page but /booking/ | the bar at the foot of the phone’s window, the button after Đặt bàn, now that we have the Zalo number (the English pages keep Call) | Gọi | Zalo |
| /booking/ | the ways to reach us, three new rows: Zalo · 0866 161 600, WhatsApp · +84 866 161 600, Facebook · Messenger | — | the same |
| every page | the footer’s Talk to us, a new link under Instagram: Facebook | — | Facebook |
| /booking/ | under the booking form: Eight or more? Call us on +84 866 161 600. (was: Ten or more? Tell us about your group and we’ll look after you personally.) | Nhóm từ mười khách trở lên? Hãy cho chúng tôi biết về nhóm của bạn, chúng tôi sẽ sắp xếp riêng. | Nhóm từ tám khách trở lên? Hãy gọi cho chúng tôi qua số +84 866 161 600. |
| /booking/ | under the booking form: Trouble with the booking form? +84 866 161 600 · Zalo · WhatsApp · Messenger. (was: … +84 866 161 600 · hello@sol.pizza.) | Không đặt được qua biểu mẫu? +84 866 161 600 · hello@sol.pizza. | Không đặt được qua biểu mẫu? +84 866 161 600 · Zalo · WhatsApp · Messenger. |
| /booking/ | Groups and private dining, the line under the heading: For groups of eight or more and private dining, please call our hotline, +84 866 161 600. (was: For groups of ten or more and private dining, please call our hotline, +84 866 161 600, or send us the details below.) | Với nhóm từ mười khách trở lên hoặc tiệc riêng, vui lòng gọi hotline +84 866 161 600 hoặc gửi thông tin theo mẫu dưới đây. | Với nhóm từ tám khách trở lên hoặc tiệc riêng, vui lòng gọi hotline +84 866 161 600. |
| /booking/ | meta description: Book a table online at Sol, Tây Hồ, Hanoi. For a group of eight or more or a private dinner, call us. Tuesday to Sunday, 5pm–11pm, from the day we open. (was: Book a table online at Sol, Tây Hồ, Hanoi, or tell us about a group of ten or more or a private dinner. …) | Đặt bàn trực tuyến tại Sol, Tây Hồ, Hà Nội, hoặc gửi yêu cầu cho nhóm từ mười khách và tiệc riêng. Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương. | Đặt bàn trực tuyến tại Sol, Tây Hồ, Hà Nội. Nhóm từ tám khách hoặc tiệc riêng, vui lòng gọi điện. Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương. |
| /booking/ (only while online booking is off, so not today) | meta description: Call or email to hold a table at Sol, Tây Hồ, Hanoi. For a group of eight or more or a private dinner, call us. … (was: … or tell us about a group of ten or more or a private dinner. …) | Gọi điện hoặc gửi email để giữ bàn tại Sol, Tây Hồ, Hà Nội, hoặc gửi yêu cầu cho nhóm từ mười khách trở lên và tiệc riêng. … | Gọi điện hoặc gửi email để giữ bàn tại Sol, Tây Hồ, Hà Nội. Nhóm từ tám khách hoặc tiệc riêng, vui lòng gọi điện. … |
| /booking/ | a new section, Delivery: We deliver within 3 km of the restaurant, from the day we open. To order, call us or send us a message. (Once we’re open, without “, from the day we open”.) Then the phone, Zalo, WhatsApp, Messenger and Instagram as links | — | Giao hàng · Chúng tôi giao hàng trong bán kính 3 km quanh nhà hàng, kể từ ngày khai trương. Để đặt món, bạn cứ gọi điện hoặc nhắn tin cho chúng tôi. |
| /menu/, /menu/wine/, /menu/bar/ | Good to know, a new line: Delivery within 3 km of the restaurant, from the day we open: to order, call us or send us a message. (Once we’re open, without “, from the day we open”.) | — | Giao hàng trong bán kính 3 km quanh nhà hàng, kể từ ngày khai trương: để đặt món, bạn cứ gọi điện hoặc nhắn tin cho chúng tôi. |
| /privacy/guests/ (draft: full preview only) | What we keep, and why, the row “You write to us”, without the form: What you write, and your contact details | Nội dung bạn viết và thông tin liên hệ. Các biểu mẫu gửi yêu cầu trên trang web này chuyển những thông tin đó tới kênh trò chuyện của đội ngũ chúng tôi (Google Chat). … | Nội dung bạn viết và thông tin liên hệ |
| /privacy/guests/ (draft: full preview only) | Who handles it for us, two lines without the form, as they were before it: Google Workspace: our email · Cloudflare: serves this website | Google Workspace: hộp thư của chúng tôi, và Google Chat, nơi tiếp nhận các yêu cầu gửi từ trang web này · Cloudflare: vận hành máy chủ cho trang web này, và chuyển tiếp các yêu cầu gửi từ trang web | Google Workspace: hộp thư của chúng tôi · Cloudflare: vận hành máy chủ cho trang web này |
| /privacy/guests/ (draft: full preview only) | How long we keep it: Emails and messages: [to come] (was: Emails and enquiries: [to come]); and under the title, Last updated 16 December 2026 | Email và yêu cầu: [sẽ cập nhật] · Cập nhật lần cuối: 09/12/2026 | Email và tin nhắn: [sẽ cập nhật] · Cập nhật lần cuối: 16/12/2026 |
| /accessibility/ (draft: full preview only) | The website, what is checked with a keyboard: the menu and the cookie choices (was: the menu, the cookie choices and the enquiry forms); and under the title, Last updated 16 December 2026 | …và kiểm tra menu, lựa chọn cookie và các biểu mẫu bằng bàn phím. · Cập nhật lần cuối: 13/10/2026 | …và kiểm tra menu cùng các lựa chọn cookie bằng bàn phím. · Cập nhật lần cuối: 16/12/2026 |

### No longer on the site

| Page | English | Old VI |
| --- | --- | --- |
| every page | header tab and the phone’s menu: Careers (it stays in the footer) | Tuyển dụng |
| / | the third column of the Visit section (which is on the booking page now): Talk to us, with the phone, the email and Instagram | Liên hệ |
| /booking/ (it was on / until now) | Good to know, the row on children: Children · Very welcome. We have high chairs, and the kitchen will happily make something plain. With no other answer yet, the heading goes too, until one arrives | Trẻ em · Rất hoan nghênh. Có ghế ăn cho bé, và bếp sẵn sàng làm món đơn giản. · Thông tin hữu ích (the heading) |
| /menu/, /menu/wine/, /menu/bar/ | Good to know: Children are very welcome. Please keep them at the table — there’s a live fire in the room. | Trẻ em luôn được chào đón. Vui lòng để các bé ngồi tại bàn — lò củi trong phòng luôn đỏ lửa. |
| /booking/ | the line at the foot of the page, now that Visit is there: Tuesday to Sunday, 5pm–11pm, from the day we open · No 7, Lane 88 Quang An Street, Tây Hồ, Hanoi · Hours, address and getting here | Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương · Số 7, Ngõ 88 Quảng An, Tây Hồ, Hà Nội · Giờ mở cửa, địa chỉ và đường đến |
| /booking/ | the enquiry form: its heading and the line under it (Tell us about it · The date, how many of you, and anything we should know. We’ll write back with what we can do.), its labels, the line “Nine or fewer? Book online, above.”, its button, and everything it said once an enquiry was sent or not. Those last are listed below, under “the group enquiry sends for real” | Cho chúng tôi biết về buổi tiệc · Ngày nào, bao nhiêu người, và những điều chúng tôi nên biết. Chúng tôi sẽ phản hồi và cho bạn biết những gì chúng tôi có thể sắp xếp. · Họ tên · Điện thoại hoặc Zalo · Email · Ngày · Số khách · Nhóm từ chín khách trở xuống có thể đặt bàn trực tuyến ở phía trên. · Dịp tổ chức · Ngân sách mỗi người · Thông tin thêm · (không bắt buộc) · Gửi yêu cầu |
| /booking/ (only while online booking is off, so not today) | the form to ask for a table in opening week: Hold me a table for opening week · Tell us who’s coming and when, and we’ll write back to confirm. · Which night, and roughly what time | Giữ bàn cho tôi trong tuần khai trương · Hãy cho chúng tôi biết bạn đi mấy người và vào tối nào, chúng tôi sẽ trả lời để xác nhận. · Tối nào, khoảng mấy giờ |

### Questions for Linh

1. **“Giao hàng”** for Delivery, and “Để đặt món, bạn cứ gọi điện hoặc nhắn tin cho chúng tôi.”: both are mine, in the tone of “bạn cứ gọi điện hoặc gửi email”, which the booking page already had. Change either freely.
2. **“Hãy gọi cho chúng tôi qua số…”** under the booking form: your sentence further down says “vui lòng gọi hotline…”. Say if the first should match it.

## Website review follow-ups: privacy and cookies on one page (16 Dec 2026)

The cookie notice (`/vi/privacy/cookies/`) is now on the privacy page, `/vi/privacy/`, under the applicant privacy notice, at `#cookies`, and the old address leads there. Both notices are word for word as they were, with their tables and their “Cập nhật lần cuối” dates (checked: the two old pages held 144 pieces of text, and the one page holds the same 144, in the same order, in each language). One link changed where it goes, not its words: in the cookie notice’s Câu hỏi, “thông báo bảo mật dành cho ứng viên” now goes to that notice’s heading, higher up the same page, where it used to open the applicants’ page.

The rest of this pull request changes no Vietnamese: there are fewer lines (rules) on the pages, and the job pages’ descriptions in search results are shorter in English only (the Vietnamese ones already fitted).

### New and changed

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page, the footer | Privacy & cookies: one link, where there were two (was: Privacy · Cookies) | Bảo mật · Cookie | Bảo mật & cookie |
| /privacy/ | page title, in the browser’s tab and in a shared link: Privacy and cookies — Sol (was: Applicant privacy notice — Sol) | Thông báo bảo mật dành cho ứng viên — Sol | Bảo mật và cookie — Sol |
| /privacy/ | meta description, under the title in a shared link, the two old pages’ joined: How Sol collects, uses and stores personal data from job applicants, what sol.pizza keeps in your browser, and how to change your choice. (was, for the applicants’ notice alone: How Sol collects, uses and stores personal data from job applicants, under the Law on Personal Data Protection 91/2025/QH15.) | Cách Sol thu thập, sử dụng và lưu trữ dữ liệu cá nhân của ứng viên, theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15. | Cách Sol thu thập, sử dụng và lưu trữ dữ liệu cá nhân của ứng viên, những gì sol.pizza lưu trong trình duyệt của bạn, và cách thay đổi lựa chọn. |

### No longer on the site

| Page | English | Old VI |
| --- | --- | --- |
| /privacy/cookies/ | page title and meta description: Cookies — Sol · What sol.pizza keeps in your browser, and how to change your choice. (`/privacy/`’s own are for both notices now, above) | Cookie — Sol · Những gì sol.pizza lưu trong trình duyệt của bạn, và cách thay đổi lựa chọn. |
| every page, the footer (full preview only) | the two links meant for the day the guest privacy notice became a page: Privacy · Applicant privacy. It will join the privacy page instead, and the footer keeps its one link | Quyền riêng tư · Bảo mật cho ứng viên |

### Questions for Linh

1. **“Bảo mật & cookie”**, the footer’s one link to the privacy page: is “&” right there, or would “Bảo mật và cookie” read better? (The page’s title says “và”, as the English says “and”.)

## Website review, November 2026: the group enquiry sends for real (9 Dec 2026)

Linh's and Quoc Anh's review, third of three pull requests. The enquiry form on the booking page (`/vi/booking/#groups`) no longer opens the guest's email app. Pressing its button sends the enquiry to the team, and the page says whether it went. The form's labels, and the lines above it, are as they were. The same new lines are on the form that asks for a table in opening week, which is on `/booking/` only while online booking is off, so not today.

### New and changed

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /booking/ | the form's button: Send enquiry (was: Send by email) | Gửi qua email | Gửi yêu cầu |
| /booking/ | on the button while the enquiry is on its way (a screen reader hears it too): Sending… | — | Đang gửi… |
| /booking/ | once it has gone, in the form's place: Thank you. Your enquiry has been sent. We’ll be in touch soon. | — | Cảm ơn bạn. Yêu cầu của bạn đã được gửi đi. Chúng tôi sẽ sớm liên hệ với bạn. |
| /booking/ | if it didn't go, under the button, followed by the hotline, Zalo (once we have the number) and hello@sol.pizza: Sorry, your enquiry wasn’t sent. What you typed is still here. Please try again, or reach us another way: | — | Rất tiếc, yêu cầu của bạn chưa được gửi đi. Những gì bạn đã nhập vẫn còn nguyên. Bạn vui lòng thử lại, hoặc liên hệ với chúng tôi theo cách khác: |
| /booking/ | the same place, when too many enquiries have come from one connection: Your enquiry wasn’t sent. Several have come from this connection in a short time, so we can’t take another just now. What you typed is still here. Please reach us another way: | — | Yêu cầu của bạn chưa được gửi đi. Đã có nhiều yêu cầu được gửi từ kết nối này trong thời gian ngắn, nên lúc này chúng tôi chưa thể nhận thêm. Những gì bạn đã nhập vẫn còn nguyên. Bạn vui lòng liên hệ với chúng tôi theo cách khác: |
| /booking/ | when it didn't go, over the box holding what the guest typed: Your message, ready to copy: | — | Nội dung của bạn, để tiện sao chép: |
| /booking/ | under the form: We use these details only to answer your enquiry. | — | Chúng tôi chỉ dùng những thông tin này để trả lời yêu cầu của bạn. |
| /booking/ | the same line once the guest privacy notice is public, the last words a link to it: We use these details only to answer your enquiry: see our privacy notice. | — | Chúng tôi chỉ dùng những thông tin này để trả lời yêu cầu của bạn: xem thông báo về quyền riêng tư. |
| /booking/ | in the form's place, in a browser with JavaScript off: To send us an enquiry, call +84 866 161 600 or write to hello@sol.pizza. | — | Để gửi yêu cầu, bạn vui lòng gọi +84 866 161 600 hoặc viết cho chúng tôi qua hello@sol.pizza. |
| /booking/ | the browser's bubble on a box the server didn't accept: Please check this and try again. On the email box: Please check the email address. | — | Bạn vui lòng kiểm tra lại mục này rồi thử lại. · Bạn vui lòng kiểm tra lại địa chỉ email. |
| /booking/ (previews only, never sol.pizza) | where a preview of the website stands in for the confirmation: Preview: nothing was sent. This is a preview of the website, so your enquiry went nowhere. On sol.pizza, the team would receive this: | — | Bản xem trước: chưa có gì được gửi đi. Đây là bản xem trước của trang web, nên yêu cầu của bạn chưa được chuyển đi đâu cả. Trên sol.pizza, đội ngũ Sol sẽ nhận được nội dung sau: |
| /booking/ (in the page, never shown) | the label of a box hidden from every guest, there to catch programs that fill in forms: Leave this box empty | — | Vui lòng để trống ô này |
| /privacy/guests/ (draft: full preview only) | What we keep, and why, the row “You write to us”: What you write, and your contact details. The enquiry forms on this website pass them to our team’s chat (Google Chat). The website keeps no copy of an enquiry. It notes the internet address each one came from, only to limit how many can be sent, and removes addresses more than a day old each time a new enquiry arrives (was: What you write, and your contact details (the private dining and opening-week forms write an email from your own app)) | Nội dung bạn viết và thông tin liên hệ (các biểu mẫu tiệc riêng và tuần khai trương soạn một email từ ứng dụng của chính bạn) | Nội dung bạn viết và thông tin liên hệ. Các biểu mẫu gửi yêu cầu trên trang web này chuyển những thông tin đó tới kênh trò chuyện của đội ngũ chúng tôi (Google Chat). Trang web không lưu lại bản sao nào của yêu cầu. Trang web chỉ ghi lại địa chỉ internet nơi mỗi yêu cầu được gửi đi, nhằm giới hạn số lượng yêu cầu có thể gửi, và xoá những địa chỉ đã lưu quá một ngày mỗi khi có yêu cầu mới |
| /privacy/guests/ (draft: full preview only) | Who handles it for us: Google Workspace: our email, and Google Chat, where the enquiries sent from this website arrive (was: Google Workspace: our email) | Google Workspace: hộp thư của chúng tôi | Google Workspace: hộp thư của chúng tôi, và Google Chat, nơi tiếp nhận các yêu cầu gửi từ trang web này |
| /privacy/guests/ (draft: full preview only) | Who handles it for us: Cloudflare: serves this website, and passes on the enquiries sent from it (was: Cloudflare: serves this website) | Cloudflare: vận hành máy chủ cho trang web này | Cloudflare: vận hành máy chủ cho trang web này, và chuyển tiếp các yêu cầu gửi từ trang web |
| /privacy/guests/ (draft: full preview only) | under the title: Last updated 9 December 2026 (was: 13 October 2026) | Cập nhật lần cuối: 13/10/2026 | Cập nhật lần cuối: 09/12/2026 |

### No longer on the site

| Page | English | Old VI |
| --- | --- | --- |
| /booking/ | under the form: This opens your email app with the details filled in: send it from there. Or write to us at hello@sol.pizza. | Nút này mở ứng dụng email với nội dung đã điền sẵn: bạn chỉ cần gửi đi. Hoặc viết cho chúng tôi qua hello@sol.pizza. |
| /booking/ | after Send: Your email app should have opened with your message. If it didn’t, copy the message below and send it to hello@sol.pizza. The box with the message, for screen readers: Your message; in the box: To: · Subject: | Ứng dụng email của bạn lẽ ra đã mở với nội dung điền sẵn. Nếu chưa thấy, hãy sao chép nội dung dưới đây và gửi tới hello@sol.pizza.; Nội dung email; Gửi tới: · Tiêu đề: |

### Questions for Linh

1. **“Yêu cầu” for an enquiry.** The button says Gửi yêu cầu and the confirmation “Yêu cầu của bạn đã được gửi đi”. Your own line above the form says “gửi thông tin theo mẫu dưới đây”. Say if the button should follow it (Gửi thông tin), or if “yêu cầu” reads well.
2. **“Chúng tôi sẽ sớm liên hệ với bạn.”** The English promises only “We’ll be in touch soon”: nobody has set a reply time. When one is set, both lines can say it.
3. **The two lines for an enquiry that didn’t go** are the ones a guest reads when something has gone wrong. Say if “Rất tiếc, yêu cầu của bạn chưa được gửi đi” is the right tone, or too formal.

## Website review, November 2026: three tabs, a longer home page, one Reservations page (9 Dec 2026)

Linh's and Quoc Anh's review, second of three pull requests. The header has three tabs: Thực đơn, **Đặt chỗ** (the booking page; the red button beside it still says Đặt bàn) and Tuyển dụng (the jobs pages: its English is now “Careers”; the Vietnamese is the word the footer already used). Giới thiệu and Sự kiện are no longer tabs, and Tiệc riêng and Ghé thăm no longer have pages: private dining is part of the booking page, and Visit is the last section of the home page. A group now starts at ten, not seven.

Most Vietnamese only **moved**, word for word, and isn’t listed line by line:

- From `/visit-us/` to the home page’s last section (`/vi/#visit`): Ghé thăm; “Sol nằm ở hai tầng đầu của tòa nhà số 7, ngõ 88 Quảng An. Chúng tôi sắp khai trương.”; Giờ mở cửa with Thứ Hai: Đóng cửa and “Từ ngày chúng tôi khai trương.”; Địa chỉ with Mở trong Google Maps, and Chỉ đường (the phone bar’s word) now beside it; Liên hệ; Thông tin hữu ích with Trẻ em and its answer, and the questions still waiting.
- From `/private-dining/` to the booking page (`/vi/booking/#groups`): the heading Nhóm đông và tiệc riêng; “Cho chúng tôi biết về buổi tiệc” and the line under it; the form’s labels and its button; the three sections still waiting (Không gian, Thực đơn set, Mức chi tối thiểu).
- On the home page: “Một nhà hàng của khu phố, lấy pizza làm trung tâm.” and “Ẩm thực Ý–Mỹ bắt đầu từ những người nhập cư…” are `/about/`’s title and first paragraph, now also in the home page’s About section, above “Sol Pizza đã đóng cửa năm ngoái…”, which was already there. Its small label, Về Sol, is the one `/jobs/` uses.
- The rows Điện thoại, Email and Instagram (and Zalo, WhatsApp, Facebook once we have them) were in the booking box; they are now under a heading of their own on the booking page, and in the Liên hệ column of the home page’s Visit section.

### New and changed

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page | header tab and the phone’s menu: Reservations (a new tab, to the booking page) | — | Đặt chỗ |
| every page | footer list: Reservations (was: Booking) | Đặt bàn | Đặt chỗ |
| /booking/ | page title: Reservations — Sol, Tây Hồ (was: Booking — Sol, Tây Hồ) | Đặt bàn — Sol, Tây Hồ | Đặt chỗ — Sol, Tây Hồ |
| /booking/ | meta description: Book a table online at Sol, Tây Hồ, Hanoi, or tell us about a group of ten or more or a private dinner. Tuesday to Sunday, 5pm–11pm, from the day we open. (was: No 7, Lane 88 Quang An Street, Tây Hồ, Hanoi. Tuesday to Sunday, 5pm–11pm, from the day we open. Book online, or call or email us.) | Số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương. Đặt bàn trực tuyến, hoặc gọi điện hay gửi email. | Đặt bàn trực tuyến tại Sol, Tây Hồ, Hà Nội, hoặc gửi yêu cầu cho nhóm từ mười khách và tiệc riêng. Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương. |
| /booking/ | under the booking form: Ten or more? Tell us about your group and we’ll look after you personally. (was: Seven or more? …) | Nhóm từ bảy người trở lên? Hãy cho chúng tôi biết về nhóm của bạn, chúng tôi sẽ sắp xếp riêng. | Nhóm từ mười khách trở lên? Hãy cho chúng tôi biết về nhóm của bạn, chúng tôi sẽ sắp xếp riêng. |
| /booking/ | a new heading over the phone, email and Instagram rows: Other ways to reach us | — | Các cách liên hệ khác |
| /booking/, / | the Facebook row, once we have the page’s address: its link reads Messenger, in both languages | — | Messenger |
| /booking/ | Groups and private dining, the line under the heading, in Linh’s wording: For groups of ten or more and private dining, please call our hotline, +84 866 161 600, or send us the details below. (was, on /private-dining/: For seven or more, or a night that’s all yours: tell us what you have in mind, and we’ll come back to you.) | Từ bảy người trở lên, hay một buổi tối chỉ dành riêng cho bạn: hãy cho chúng tôi biết bạn muốn tổ chức thế nào, chúng tôi sẽ liên hệ lại. | Với nhóm từ mười khách trở lên hoặc tiệc riêng, vui lòng gọi hotline +84 866 161 600 hoặc gửi thông tin theo mẫu dưới đây. |
| /booking/ | the enquiry form, a new line under Number of guests (which now starts at 10): Nine or fewer? Book online, above. | — | Nhóm từ chín khách trở xuống có thể đặt bàn trực tuyến ở phía trên. |
| /booking/ | the enquiry form’s Email is required now: the word beside it goes | Email (không bắt buộc) | Email |
| / | the About section’s small label: About Sol (was: Our story) | Câu chuyện của chúng tôi | Về Sol |
| / | the map, in the Visit section (once we have Google’s address for it): its label, its button and the line under the button: Map · Show the map · The map is Google’s: it loads from Google Maps when you press the button. | — | Bản đồ · Xem bản đồ · Bản đồ do Google cung cấp: chỉ khi bạn bấm nút, bản đồ mới được tải từ Google Maps. |
| / | the map’s name for screen readers: Map: Sol, No 7, Lane 88 Quang An Street, Tây Hồ, Hanoi | — | Bản đồ: Sol, Số 7, Ngõ 88 Quảng An, Tây Hồ, Hà Nội |
| / (full preview only) | Our team, a new section waiting for its content; its placeholders: [Role] · [Two or three lines, to come] (the heading was The team, on /about/) | Đội ngũ · [Vài dòng giới thiệu, sẽ cập nhật] | Đội ngũ của chúng tôi · [Vị trí] · [Hai, ba dòng giới thiệu, sẽ cập nhật] |
| / (full preview only) | the map’s placeholder: [It loads from Google only when a guest presses “Show the map”] | — | [Chỉ tải từ Google khi khách bấm “Xem bản đồ”] |
| /404 | the second button: Reservations (was: Booking) | Đặt bàn | Đặt chỗ |
| /404 | the links under the buttons: Home · About · Visit · Careers (was: About · Events · Private dining · Visit · Home) | Giới thiệu · Sự kiện · Tiệc riêng · Ghé thăm · Trang chủ | Trang chủ · Giới thiệu · Ghé thăm · Tuyển dụng |

### No longer on the site

| Page | English | Old VI |
| --- | --- | --- |
| every page | header tabs: About · Events · Private dining · Visit (About and Events stay in the footer) | Giới thiệu · Sự kiện · Tiệc riêng · Ghé thăm |
| / | the three cards under the first screen: Menu · Pizza from the wood oven, pasta made in-house and 26 wines by the glass. · See the menu; Private dining · Seven or more, or a night that’s all yours. · Tell us about it; Events · Eclipse is Sol’s pop-up series. · See what’s on | Thực đơn · Pizza từ lò củi, mì Ý làm tại nhà hàng và 26 loại vang theo ly. · Xem thực đơn; Tiệc riêng · Từ bảy người trở lên, hay một buổi tối chỉ dành riêng cho bạn. · Cho chúng tôi biết; Sự kiện · Eclipse là chuỗi sự kiện pop-up của Sol. · Xem lịch sự kiện |
| / | the story block’s heading (it is still `/about/`’s): We closed Sol Pizza to build Sol. | Chúng tôi đóng cửa Sol Pizza để xây dựng Sol. |
| / | the old visit block: Opening · Soon; Where · Lane 88 Quang An, Tây Hồ; Kitchen · Wood-fired Italian-American; Hours · Tue–Sun, 5pm–11pm; and the button Hours and address | Khai trương · Sắp tới; Địa điểm · Ngõ 88 Quảng An, Tây Hồ; Bếp · Lò củi, ẩm thực Ý–Mỹ; Giờ mở cửa · Thứ Ba – CN, 17:00 – 23:00; Giờ mở cửa và địa chỉ |
| /visit-us/ | page title and meta description: Visit — Sol, Tây Hồ · Sol is at No 7, Lane 88 Quang An Street, Tây Hồ, Hanoi. Open Tuesday to Sunday, 5pm–11pm, from the day we open. | Ghé thăm — Sol, Tây Hồ · Sol ở số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. Mở cửa Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương. |
| /visit-us/ | the page’s title: Find us (still the footer’s first heading) | Tìm chúng tôi |
| /visit-us/ | the Book a table box at the foot of the page, with the “Seven or more?” line | Đặt bàn · Nhóm từ bảy người trở lên? … |
| /private-dining/ | page title and meta description: Private dining — Sol, Tây Hồ · Groups of seven or more and private dining at Sol, No 7, Lane 88 Quang An, Tây Hồ, Hanoi. Tell us what you have in mind. | Tiệc riêng — Sol, Tây Hồ · Nhóm từ bảy người trở lên và tiệc riêng tại Sol, số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. Hãy cho chúng tôi biết bạn muốn tổ chức thế nào. |
| /private-dining/ | the small label over the title: Private dining | Tiệc riêng |
| /booking/ | the line under the title: Book online below, or call or email us. | Đặt bàn trực tuyến ngay bên dưới, hoặc gọi điện hay gửi email cho chúng tôi. |
| /about/ | The team, and its line: Ngọc runs the kitchen. | Đội ngũ · Ngọc phụ trách bếp. |
| /press/ | The facts, one row: The kitchen · Ngọc runs the kitchen. | Bếp · Ngọc phụ trách bếp. |

### Questions for Linh

1. **“Khách” or “người”.** Your line for groups says “nhóm từ mười khách trở lên”, so the line under the booking form now says “Nhóm từ mười khách trở lên?” too (it said “bảy người”). Say if it should stay “người”.
2. **“Các cách liên hệ khác”** for “Other ways to reach us”, and **“Nhóm từ chín khách trở xuống có thể đặt bàn trực tuyến ở phía trên.”** under the number of guests: both are mine. Change either freely.
3. **“Đặt chỗ” and “Đặt bàn”** now sit side by side in the header (the tab and the button). That is as decided; say if it reads oddly in use.

## Hiring round 4: five roles, 3 Dec 2026

Five roles are open: the Sous Chef, open again and in Vietnamese for the first time; the Pizza Chef and the Commis, both new; the Steward, which is the Kitchen Porter renamed; and the Waiter / Waitress, which is the Server renamed. Applications close on Sunday 20 December, and the start is now “đi làm ngay”, with the exact date in the offer letter. Across the round, the pay is “Thu nhập” wherever it said “Lương cơ bản”, every open role’s pay adds “Thưởng Tết theo chính sách công ty.”, and How to apply adds “Gọi hoặc Zalo: 0866 161 600.”, on `/jobs/` and on every role page. No open role mentions the Head Chef (Bếp trưởng) any more: the kitchen roles report to the Sous Chef (Bếp phó), and their interview is “Trao đổi 30 phút tại Sol”. The applicant privacy notice doesn’t name the Head Chef either now, and it lists a call or a Zalo message to the hotline among the ways an application reaches Sol (“The applicant privacy notice”, below). The Host and the Bartender sit this round out, named under a new heading, “Hiện chưa tuyển”. Back on the site with their words unchanged, as they are whenever a round is open: “Cùng chúng tôi dựng nên Sol” and its lines on `/about/`, “Chúng tôi sắp khai trương…” on `/jobs/`, and on the role pages the Apply buttons and “Không có ứng dụng email?…” under them. The Vietnamese this round’s brief gave is used word for word: the five titles, the start, “Thu nhập”, the Tết line, the call line, the Steward’s probation and the Pizza Chef’s and the Commis’s apply questions. Where a line changed, the old English is in brackets.

### The round

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | each card’s dates: Applications close Sun 20 Dec · Start immediately (was: Applications close Sat 28 Nov · Start early December 2026) | Hạn nộp: thứ Bảy 28/11 · Bắt đầu: đầu tháng 12/2026 | Hạn nộp: Chủ nhật 20/12 · Bắt đầu: đi làm ngay |
| /jobs/ | each card’s pay, for example: Pay 7,000,000–9,000,000 VND gross a month (was: Base salary 7,000,000–9,000,000 VND gross a month). The line under it is unchanged | Lương cơ bản 7.000.000 – 9.000.000 VNĐ gross/tháng | Thu nhập 7.000.000 – 9.000.000 VNĐ gross/tháng |
| /jobs/ | the groups of cards: Kitchen now comes before Front of house (no words change) | Bộ phận phục vụ, then Bếp | Bếp, then Bộ phận phục vụ |
| /jobs/ | a new list below the cards, without links: Not open right now · Host · Bartender, each with its section, Front of house | — | Hiện chưa tuyển · Lễ tân nhà hàng (Host) · Nhân viên pha chế (Bartender), each with Bộ phận phục vụ |
| /jobs/ | What you get, in any role: A 13th-month bonus based on company KPIs in every role except the Sous Chef, and a salary review every year based on performance. (was: A 13th-month bonus based on company KPIs, and a salary review every year based on performance.) | Thưởng tháng 13 theo KPI công ty, và xét tăng lương hàng năm theo hiệu quả công việc. | Thưởng tháng 13 theo KPI công ty ở mọi vị trí trừ Bếp phó, và xét tăng lương hàng năm theo hiệu quả công việc. |
| /jobs/ | What you get, in any role, a new line after it: Tết bonus according to company policy. | — | Thưởng Tết theo chính sách công ty. |
| /jobs/ | How to apply, a new line under the first paragraph: Call or Zalo: 0866 161 600. | — | Gọi hoặc Zalo: 0866 161 600. |
| /jobs/ | meta description, once the round has closed: Work with Sol in Tây Hồ, Hanoi. Applications for our opening team closed on Sunday 20 December 2026. (was: … Saturday 28 November 2026.) | Làm việc cùng Sol tại Tây Hồ, Hà Nội. Đợt tuyển đội ngũ khai trương đã đóng vào thứ Bảy 28/11/2026. | Làm việc cùng Sol tại Tây Hồ, Hà Nội. Đợt tuyển đội ngũ khai trương đã đóng vào Chủ nhật 20/12/2026. |
| /jobs/, role pages | the closed note: Applications for this round closed on Sunday 20 December. Thank you to everyone who applied. (was: … Saturday 28 November. …) | Đợt tuyển dụng này đã đóng vào thứ Bảy 28/11/2026. Cảm ơn tất cả các bạn đã ứng tuyển. | Đợt tuyển dụng này đã đóng vào Chủ nhật 20/12/2026. Cảm ơn tất cả các bạn đã ứng tuyển. |
| role pages | meta description, for example the Waiter’s: Waiter / Waitress at Sol, Tây Hồ, Hanoi. Pay 7,000,000–9,000,000 VND a month, plus service charge and tips, est. 2,000,000–4,000,000 VND a month. Applications close 20 December 2026. (was: Server at … Base salary … Applications close 28 November 2026.) | Tuyển Phục vụ nhà hàng (Server) tại Sol, Tây Hồ, Hà Nội. Lương cơ bản 7–9 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 28/11/2026. | Tuyển Phục vụ nhà hàng (Waiter / Waitress) tại Sol, Tây Hồ, Hà Nội. Thu nhập 7–9 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |
| role pages | share card, under the title (Vietnamese only), for example the Waiter’s | Lương cơ bản 7–9 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 28/11/2026. | Thu nhập 7–9 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |

### The Steward and the Waiter / Waitress

The Kitchen Porter is now the Steward, at `/jobs/steward/`, and the Server is the Waiter / Waitress, at `/jobs/waiter/`: the old addresses lead to the new pages, in both languages. Every line that changed in the two is here, beyond the round’s lines above; the rest of each description is word for word what it was.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/steward/ | page title: Steward — Sol, Tây Hồ (was: Kitchen Porter — Sol, Tây Hồ) | Nhân viên rửa bát & vệ sinh bếp (Kitchen Porter) — Sol, Tây Hồ | Nhân viên rửa bát & vệ sinh bếp (Steward) — Sol, Tây Hồ |
| /jobs/steward/ | share card, the title (Vietnamese only) | Tuyển Kitchen Porter — Sol, Tây Hồ | Tuyển Steward — Sol, Tây Hồ |
| /jobs/ | the card’s title in the Vietnamese view, and its links for screen readers: Read the role: Steward · Apply: Steward (was: … Kitchen Porter) | Nhân viên rửa bát & vệ sinh bếp (Kitchen Porter) · Xem mô tả công việc: Nhân viên rửa bát & vệ sinh bếp (Kitchen Porter) · Ứng tuyển: Nhân viên rửa bát & vệ sinh bếp (Kitchen Porter) | Nhân viên rửa bát & vệ sinh bếp (Steward) · Xem mô tả công việc: Nhân viên rửa bát & vệ sinh bếp (Steward) · Ứng tuyển: Nhân viên rửa bát & vệ sinh bếp (Steward) |
| /jobs/steward/ | under the Apply buttons: No email app? Send your CV to jobs@sol.pizza with the subject “Steward — [Your name]”. (was: … “Kitchen Porter — [Your name]”.) | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Kitchen Porter — [Tên của bạn]”. | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Steward — [Tên của bạn]”. |
| /jobs/steward/ | title: Steward (was: Kitchen Porter) | Nhân viên rửa bát & vệ sinh bếp (Kitchen Porter) | Nhân viên rửa bát & vệ sinh bếp (Steward) |
| /jobs/steward/ | fact: Reports to · Sous Chef (was: Head Chef) | Báo cáo cho · Bếp trưởng | Báo cáo cho · Bếp phó |
| /jobs/steward/ | fact: Pay · 6,500,000 – 7,500,000 VND gross per month, set on experience (was: Base salary · …) | Lương cơ bản · 6.500.000 – 7.500.000 VNĐ gross/tháng, tùy kinh nghiệm | Thu nhập · 6.500.000 – 7.500.000 VNĐ gross/tháng, tùy kinh nghiệm |
| /jobs/steward/ | fact: Applications close · Sunday 20 December 2026 (was: Saturday 28 November 2026) | Hạn nộp hồ sơ · Thứ Bảy 28/11/2026 | Hạn nộp hồ sơ · Chủ nhật 20/12/2026 |
| /jobs/steward/ | fact: Start · Immediately. The exact date is in your offer letter. (was: Early December 2026 — the exact date is in your offer letter) | Ngày bắt đầu · Đầu tháng 12/2026 — ngày chính xác được ghi trong thư mời nhận việc | Ngày bắt đầu · Đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. |
| /jobs/steward/ | The role in short: … You work under the Sous Chef, alongside the cooks. … (was: … You work under the Head Chef and the Sous Chef, alongside the cooks. …) | … Bạn làm việc dưới sự điều hành của Bếp trưởng và Bếp phó, cùng với các đầu bếp. … | … Bạn làm việc dưới sự điều hành của Bếp phó, cùng với các đầu bếp. … |
| /jobs/steward/ | Essential: Able to start immediately. (was: Able to start in early December 2026.) | Có thể bắt đầu đi làm từ đầu tháng 12/2026. | Có thể đi làm ngay. |
| /jobs/steward/ | **Pay:** 6,500,000 – 7,500,000 VND gross per month, set on experience. (was: **Base salary:** …) | **Lương cơ bản:** 6.500.000 – 7.500.000 VNĐ gross/tháng, tùy kinh nghiệm. | **Thu nhập:** 6.500.000 – 7.500.000 VNĐ gross/tháng, tùy kinh nghiệm. |
| /jobs/steward/ | a new line in the pay, after the 13-month bonus: Tết bonus according to company policy. | — | Thưởng Tết theo chính sách công ty. |
| /jobs/steward/ | **Probation:** 60 days at 100% of pay. (was: … 60 days at 85% of base salary.) | **Thử việc:** 60 ngày, hưởng 85% lương cơ bản. | **Thử việc:** 60 ngày, hưởng 100% thu nhập. |
| /jobs/steward/ | How to apply, the first paragraph: Applications close Sunday 20 December 2026. Start: immediately. The exact date is in your offer letter. Please don’t hand in your notice at your current job until you have it. (was: Applications close Saturday 28 November 2026. We expect you to start in early December 2026. The restaurant is finishing its fit-out, so the exact date will be in your offer letter. Please don’t hand in …) | Hạn chót nhận hồ sơ: thứ Bảy, ngày 28 tháng 11 năm 2026. Dự kiến bạn sẽ bắt đầu đi làm từ đầu tháng 12/2026. Nhà hàng đang hoàn thiện những hạng mục cuối, nên ngày bắt đầu chính xác sẽ được ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ … | Hạn chót nhận hồ sơ: Chủ nhật, ngày 20 tháng 12 năm 2026. Bắt đầu: đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/steward/ | Send to jobs@sol.pizza with the subject line “Steward — [Your name]”: (was: Send to jobs@sol.pizza with the subject line “Kitchen Porter — [Your name]”:) | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Kitchen Porter — [Tên của bạn]”, bao gồm: | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Steward — [Tên của bạn]”, bao gồm: |
| /jobs/steward/ | How to apply, a new line at the end: Call or Zalo: 0866 161 600. | — | Gọi hoặc Zalo: 0866 161 600. |
| /jobs/steward/ | Our process: … → 30-minute conversation at Sol → … (was: … → 30-minute conversation with the Head Chef → …) | … → Trao đổi 30 phút với Bếp trưởng → … | … → Trao đổi 30 phút tại Sol → … |

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/waiter/ | page title: Waiter / Waitress — Sol, Tây Hồ (was: Server — Sol, Tây Hồ) | Phục vụ nhà hàng (Server) — Sol, Tây Hồ | Phục vụ nhà hàng (Waiter / Waitress) — Sol, Tây Hồ |
| /jobs/waiter/ | share card, the title (Vietnamese only) | Tuyển Server — Sol, Tây Hồ | Tuyển Waiter / Waitress — Sol, Tây Hồ |
| /jobs/ | the card, a new line above the title: Openings: 2 | — | Số lượng: 2 |
| /jobs/ | the card’s title in the Vietnamese view, and its links for screen readers: Read the role: Waiter / Waitress · Apply: Waiter / Waitress (was: … Server) | Phục vụ nhà hàng (Server) · Xem mô tả công việc: Phục vụ nhà hàng (Server) · Ứng tuyển: Phục vụ nhà hàng (Server) | Phục vụ nhà hàng (Waiter / Waitress) · Xem mô tả công việc: Phục vụ nhà hàng (Waiter / Waitress) · Ứng tuyển: Phục vụ nhà hàng (Waiter / Waitress) |
| /jobs/waiter/ | under the Apply buttons: No email app? Send your CV to jobs@sol.pizza with the subject “Waiter — [Your name]”. (was: … “Server — [Your name]”.) | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Server — [Tên của bạn]”. | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Waiter — [Tên của bạn]”. |
| /jobs/waiter/ | title: Waiter / Waitress (was: Server) | Phục vụ nhà hàng (Server) | Phục vụ nhà hàng (Waiter / Waitress) |
| /jobs/waiter/ | fact, a new row: Openings · 2 | — | Số lượng tuyển · 2 |
| /jobs/waiter/ | fact: Pay · 7,000,000 – 9,000,000 VND gross per month, set on experience (was: Base salary · …) | Lương cơ bản · 7.000.000 – 9.000.000 VNĐ gross/tháng, tùy kinh nghiệm | Thu nhập · 7.000.000 – 9.000.000 VNĐ gross/tháng, tùy kinh nghiệm |
| /jobs/waiter/ | fact: Applications close · Sunday 20 December 2026 (was: Saturday 28 November 2026) | Hạn nộp hồ sơ · Thứ Bảy 28/11/2026 | Hạn nộp hồ sơ · Chủ nhật 20/12/2026 |
| /jobs/waiter/ | fact: Start · Immediately. The exact date is in your offer letter. (was: Early December 2026 — the exact date is in your offer letter) | Ngày bắt đầu · Đầu tháng 12/2026 — ngày chính xác được ghi trong thư mời nhận việc | Ngày bắt đầu · Đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. |
| /jobs/waiter/ | The role in short: … work closely with the Host and the Sous Chef to keep service smooth, accurate and welcoming. … (was: … with the Host and Head Chef …) | … phối hợp chặt chẽ với nhân viên đón khách (Host) cũng như Bếp trưởng để đảm bảo … | … phối hợp chặt chẽ với nhân viên đón khách (Host) cũng như Bếp phó để đảm bảo … |
| /jobs/waiter/ | Essential: Able to start immediately. (was: Able to start in early December 2026.) | Có thể bắt đầu đi làm từ đầu tháng 12/2026. | Có thể đi làm ngay. |
| /jobs/waiter/ | **Pay:** 7,000,000 – 9,000,000 VND gross per month, set on experience. (was: **Base salary:** …) | **Lương cơ bản:** 7.000.000 – 9.000.000 VNĐ gross/tháng, tùy kinh nghiệm. | **Thu nhập:** 7.000.000 – 9.000.000 VNĐ gross/tháng, tùy kinh nghiệm. |
| /jobs/waiter/ | a new line in the pay, after the 13-month bonus: Tết bonus according to company policy. | — | Thưởng Tết theo chính sách công ty. |
| /jobs/waiter/ | **Probation:** 60 days at 85% of pay. (was: … 60 days at 85% of base salary.) | **Thử việc:** 60 ngày, hưởng 85% lương cơ bản. | **Thử việc:** 60 ngày, hưởng 85% thu nhập. |
| /jobs/waiter/ | How to apply, the first paragraph: Applications close Sunday 20 December 2026. Start: immediately. The exact date is in your offer letter. Please don’t hand in your notice at your current job until you have it. (was: Applications close Saturday 28 November 2026. We expect you to start in early December 2026. The restaurant is finishing its fit-out, so the exact date will be in your offer letter. Please don’t hand in …) | Hạn chót nhận hồ sơ: thứ Bảy, ngày 28 tháng 11 năm 2026. Dự kiến bạn sẽ bắt đầu đi làm từ đầu tháng 12/2026. Nhà hàng đang hoàn thiện những hạng mục cuối, nên ngày bắt đầu chính xác sẽ được ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ … | Hạn chót nhận hồ sơ: Chủ nhật, ngày 20 tháng 12 năm 2026. Bắt đầu: đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/waiter/ | Send to jobs@sol.pizza with the subject line “Waiter — [Your name]”: (was: Send to jobs@sol.pizza with the subject line “Server — [Your name]”:) | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Server — [Tên của bạn]”, bao gồm: | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Waiter — [Tên của bạn]”, bao gồm: |
| /jobs/waiter/ | How to apply, a new line at the end: Call or Zalo: 0866 161 600. | — | Gọi hoặc Zalo: 0866 161 600. |

### The Sous Chef’s page

The Sous Chef is open again, from a new description (`build/jobs/sous-chef.md`, 86 lines), in Vietnamese for the first time: in September its page was in English, with a line saying so. Its page lines, then the description line by line. A line marked “word for word” is Vietnamese you have already reviewed in that description.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/sous-chef/ | page title: Sous Chef, English-speaking — Sol, Tây Hồ (was: Sous Chef — Sol, Tây Hồ) | Bếp phó — Sol, Tây Hồ | Bếp phó (Sous Chef), giao tiếp tiếng Anh — Sol, Tây Hồ |
| /jobs/sous-chef/ | meta description: Sous Chef, English-speaking at Sol, Tây Hồ, Hanoi. Pay 25,000,000 VND a month, plus service charge and tips, est. 2,000,000–4,000,000 VND a month. Applications close 20 December 2026. (was: The Sous Chef role at Sol, Tây Hồ, Hanoi. This role has been filled.) | Mô tả công việc bếp phó tại Sol, Tây Hồ, Hà Nội. Vị trí này đã tuyển xong. | Tuyển Bếp phó (Sous Chef), giao tiếp tiếng Anh tại Sol, Tây Hồ, Hà Nội. Thu nhập 25 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |
| /jobs/sous-chef/ | share card (Vietnamese only) | — | Tuyển Sous Chef, English-speaking — Sol, Tây Hồ · Thu nhập 25 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |
| /jobs/sous-chef/ | the facts the build adds: Service charge & tips · Est. 2,000,000 – 4,000,000 VND per month, starting once we open · Typical monthly total · 27,000,000 – 29,000,000 VND | — | Phí phục vụ & tip · Ước tính 2.000.000 – 4.000.000 VNĐ/tháng, bắt đầu khi nhà hàng mở cửa · Tổng thu nhập hằng tháng (ước tính) · 27.000.000 – 29.000.000 VNĐ |
| /jobs/ | the card: Openings: 1 · Run the kitchen day to day: the dough, the oven and the line, with the owner in English and the team in Vietnamese. · Pay 25,000,000 VND gross a month | — | Số lượng: 1 · Điều hành bếp hằng ngày: bột, lò và line, làm việc với chủ nhà hàng bằng tiếng Anh và với đội bếp bằng tiếng Việt. · Thu nhập 25.000.000 VNĐ gross/tháng |
| /jobs/ | the card’s title in the Vietnamese view, and the Vietnamese title under the English one in the English view | — | Bếp phó (Sous Chef), giao tiếp tiếng Anh · Bếp phó, giao tiếp tiếng Anh |
| /jobs/ | the card’s links, for screen readers only: Read the role: Sous Chef, English-speaking · Apply: Sous Chef, English-speaking | — | Xem mô tả công việc: Bếp phó (Sous Chef), giao tiếp tiếng Anh · Ứng tuyển: Bếp phó (Sous Chef), giao tiếp tiếng Anh |
| /jobs/sous-chef/ | the Apply email’s question: Two or three sentences in English on your current dough spec: flour, hydration, fermentation schedule. | — | Đoạn ngắn (2–3 câu), viết bằng tiếng Anh, về công thức bột bạn đang dùng: loại bột, tỷ lệ nước (hydration) và lịch ủ bột. |
| /jobs/sous-chef/ | under the Apply buttons: No email app? Send your CV to jobs@sol.pizza with the subject “Sous Chef — [Your name]”. | — | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Sous Chef — [Tên của bạn]”. |
| /jobs/sous-chef/ | title: Sous Chef, English-speaking | — | Bếp phó (Sous Chef), giao tiếp tiếng Anh |
| /jobs/sous-chef/ | Kitchen · Full-time · Tây Hồ, Hanoi | — (word for word in the Pizzaiolo’s description) | Bếp · Toàn thời gian · Tây Hồ, Hà Nội |
| /jobs/sous-chef/ | fact: Reports to · The owner | — | Báo cáo cho · Chủ nhà hàng |
| /jobs/sous-chef/ | fact: Openings · 1 | — (word for word in the Kitchen Porter’s description) | Số lượng tuyển · 1 |
| /jobs/sous-chef/ | fact: Pay · 25,000,000 VND gross per month | — | Thu nhập · 25.000.000 VNĐ gross/tháng |
| /jobs/sous-chef/ | fact: Hours · Six shifts a week, 48 hours maximum, one rostered day off | — (word for word in the Pizzaiolo’s description) | Giờ làm · Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch |
| /jobs/sous-chef/ | fact: Applications close · Sunday 20 December 2026 | — | Hạn nộp hồ sơ · Chủ nhật 20/12/2026 |
| /jobs/sous-chef/ | fact: Start · Immediately. The exact date is in your offer letter. | — | Ngày bắt đầu · Đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. |
| /jobs/sous-chef/ | **We are looking for a Sous Chef who is genuinely obsessed with dough. You will own our fermentation programme and run the kitchen day to day, reporting to the owner.** | — | **Chúng tôi tìm một Bếp phó thực sự đam mê bột. Bạn sẽ phụ trách chương trình lên men bột và điều hành bếp hằng ngày, báo cáo cho chủ nhà hàng.** |
| /jobs/sous-chef/ | heading: The role in short | — (word for word in the Pizzaiolo’s description) | Tóm tắt vị trí |
| /jobs/sous-chef/ | A hands-on role in a small, tight kitchen — you will be on the bench every service. You report to the owner and run the kitchen day to day: you work with the owner in English every day and lead the team in Vietnamese. Joining now means joining before we open the new space, shaping the pizza programme rather than inheriting one. | — | Một vị trí trực tiếp đứng bếp trong một căn bếp nhỏ, gọn — bạn có mặt bên bàn bếp trong mọi ca. Bạn báo cáo cho chủ nhà hàng và điều hành bếp hằng ngày: bạn làm việc với chủ nhà hàng bằng tiếng Anh mỗi ngày và dẫn dắt đội bếp bằng tiếng Việt. Gia nhập lúc này nghĩa là bạn tham gia trước khi không gian mới khai trương, cùng định hình chương trình pizza thay vì tiếp quản một chương trình có sẵn. |
| /jobs/sous-chef/ | **Own the dough.** Mixing, bulk fermentation, balling, cold retard and proof management, with daily temperature and hydration logs. | — | **Làm chủ bột.** Trộn bột, ủ khối (bulk fermentation), chia viên, ủ lạnh và kiểm soát quá trình ủ, ghi nhật ký nhiệt độ và tỷ lệ nước (hydration) hằng ngày. |
| /jobs/sous-chef/ | **Run the wood-fired oven.** Fire management, deck temperature and bake consistency from the first pizza to the last. | — | **Vận hành lò củi.** Kiểm soát lửa, nhiệt độ mặt lò và độ đồng đều khi nướng, từ chiếc pizza đầu tiên đến chiếc cuối cùng. |
| /jobs/sous-chef/ | **Lead the line.** The Pizza Chefs, the Commis and the Steward, daily prep lists, and the pass at peak. | — | **Dẫn dắt line.** Các Pizza Chef, Commis và Steward, danh sách sơ chế hằng ngày, và khu pass vào giờ cao điểm. |
| /jobs/sous-chef/ | **Hold the numbers.** Food cost to a 28% target, weekly counts, waste down. | — | **Giữ vững các con số.** Chi phí thực phẩm theo mục tiêu 28%, kiểm kho hằng tuần, giảm hao hụt. |
| /jobs/sous-chef/ | **Open to Vietnamese nationals only.** We do not sponsor work permits for this role. | — | **Chỉ dành cho ứng viên quốc tịch Việt Nam.** Chúng tôi không bảo lãnh giấy phép lao động cho vị trí này. |
| /jobs/sous-chef/ | heading: What you will own | — (word for word in the Pizzaiolo’s description) | Trách nhiệm cụ thể |
| /jobs/sous-chef/ | heading: 1. Dough & pizza programme | — | 1. Bột và chương trình pizza |
| /jobs/sous-chef/ | Own the full dough cycle: mixing, bulk fermentation, balling, cold retard and proof management, with daily temperature and hydration logs. | — | Phụ trách toàn bộ quy trình làm bột: trộn bột, ủ khối, chia viên, ủ lạnh và kiểm soát quá trình ủ, ghi nhật ký nhiệt độ và tỷ lệ nước hằng ngày. |
| /jobs/sous-chef/ | Adjust hydration, fermentation times and flour blends for Hanoi’s seasonal humidity and temperature swings. | — | Điều chỉnh tỷ lệ nước, thời gian ủ và tỷ lệ phối trộn bột theo độ ẩm và nhiệt độ thay đổi theo mùa ở Hà Nội. |
| /jobs/sous-chef/ | Operate and manage our wood-fired oven — fire management, deck temperature control and bake consistency. | — | Vận hành và quản lý lò củi — kiểm soát lửa, nhiệt độ mặt lò và độ đồng đều khi nướng. |
| /jobs/sous-chef/ | Maintain a documented dough spec sheet template so results are reproducible by any trained cook. | — | Duy trì bảng tiêu chuẩn bột (dough spec sheet) bằng văn bản, để bất kỳ đầu bếp nào đã được đào tạo cũng làm ra kết quả như nhau. |
| /jobs/sous-chef/ | heading: 2. Service & line leadership | — | 2. Điều hành ca và dẫn dắt line |
| /jobs/sous-chef/ | Run the kitchen day to day as its senior decision-maker: you report to the owner and work with them in English every day. | — | Điều hành bếp hằng ngày với vai trò người ra quyết định cao nhất trong bếp: bạn báo cáo cho chủ nhà hàng và làm việc với chủ nhà hàng bằng tiếng Anh mỗi ngày. |
| /jobs/sous-chef/ | Run the pass during peak service, calling tickets and managing pace. | — | Điều phối khu pass trong giờ cao điểm: gọi order và kiểm soát nhịp độ ra món. |
| /jobs/sous-chef/ | Lead the kitchen team — the Pizza Chefs, the Commis and the Steward — in Vietnamese: set daily prep lists across all stations and verify mise en place before every service. | — | Dẫn dắt đội bếp — các Pizza Chef, Commis và Steward — bằng tiếng Việt: lập danh sách sơ chế hằng ngày cho tất cả các trạm và kiểm tra mise en place trước mỗi ca. |
| /jobs/sous-chef/ | Hold plating, portion and recipe standards on every dish that leaves the kitchen. | — | Giữ tiêu chuẩn trình bày, định lượng và công thức cho mọi món ra khỏi bếp. |
| /jobs/sous-chef/ | heading: 3. Cost, inventory & suppliers | — | 3. Chi phí, tồn kho và nhà cung cấp |
| /jobs/sous-chef/ | Track food cost and theoretical vs. actual COGS against a target of 28% of kitchen revenue. | — | Theo dõi chi phí thực phẩm và giá vốn hàng bán (COGS) lý thuyết so với thực tế, theo mục tiêu 28% doanh thu bếp. |
| /jobs/sous-chef/ | Run weekly inventory counts, manage yields, and log and reduce waste. | — | Kiểm kho hằng tuần, quản lý tỷ lệ thành phẩm (yield), ghi lại và giảm hao hụt. |
| /jobs/sous-chef/ | Place orders, check deliveries against invoices, and flag price movements and quality issues to the owner. | — | Đặt hàng, đối chiếu hàng nhập với hóa đơn, và báo cho chủ nhà hàng khi giá cả biến động hoặc chất lượng có vấn đề. |
| /jobs/sous-chef/ | heading: 4. Food safety & kitchen standards | — | 4. An toàn thực phẩm và tiêu chuẩn bếp |
| /jobs/sous-chef/ | Keep good food safety habits across the kitchen: temperature checks, cold-chain discipline, labelling, date rotation and allergen separation. | — | Duy trì thói quen an toàn thực phẩm tốt trong toàn bếp: kiểm tra nhiệt độ, giữ chuỗi lạnh, dán nhãn, xoay vòng theo hạn dùng và tách riêng chất gây dị ứng. |
| /jobs/sous-chef/ | Help keep the kitchen compliant with Vietnamese food safety regulations and ready for inspection. | — | Giúp bếp tuân thủ các quy định về an toàn thực phẩm của Việt Nam và luôn sẵn sàng cho các đợt kiểm tra. |
| /jobs/sous-chef/ | Enforce clean-as-you-go and end-of-shift closedown standards. | — | Duy trì tiêu chuẩn dọn dẹp liên tục trong ca và quy trình đóng bếp cuối ca. |
| /jobs/sous-chef/ | heading: 5. Team development | — | 5. Phát triển đội ngũ |
| /jobs/sous-chef/ | Train and mentor the Pizza Chefs and Commis on dough handling, station discipline and knife skills. | — | Đào tạo và kèm cặp các Pizza Chef và Commis về xử lý bột, kỷ luật tại trạm và kỹ năng dùng dao. |
| /jobs/sous-chef/ | Run kitchen onboarding for new starters and sign off station competency. | — | Hướng dẫn hội nhập cho nhân viên bếp mới và xác nhận năng lực đứng trạm. |
| /jobs/sous-chef/ | Contribute to rostering and holiday planning with the owner. | — | Cùng chủ nhà hàng lập lịch làm việc và kế hoạch nghỉ phép của bếp. |
| /jobs/sous-chef/ | heading: Your first 90 days | — (word for word in the Pizzaiolo’s description) | 90 ngày đầu tiên |
| /jobs/sous-chef/ | **Days 1–30.** Learn every station and the current dough spec. Take over daily dough production. With the owner, hire and train the new kitchen team. | — | **Ngày 1–30.** Nắm vững mọi trạm và công thức bột hiện tại. Tiếp quản việc sản xuất bột hằng ngày. Cùng chủ nhà hàng tuyển dụng và đào tạo đội bếp mới. |
| /jobs/sous-chef/ | **Days 31–60.** Own the prep list and inventory count. Document the dough spec sheet and station SOPs. | — | **Ngày 31–60.** Phụ trách danh sách sơ chế và kiểm kho. Viết thành văn bản bảng tiêu chuẩn bột và SOP của từng trạm. |
| /jobs/sous-chef/ | **Days 61–90.** Hold food cost at 28% for a full month, and deliver one measurable improvement to consistency, waste or ticket times. | — | **Ngày 61–90.** Giữ chi phí thực phẩm ở mức 28% trong trọn một tháng, và tạo ra một cải tiến đo lường được về độ đồng đều, hao hụt hoặc thời gian ra món. |
| /jobs/sous-chef/ | heading: How performance is measured | — (word for word in the Pizzaiolo’s description) | Tiêu chí đánh giá |
| /jobs/sous-chef/ | Food cost percentage against the 28% target | — | Tỷ lệ chi phí thực phẩm so với mục tiêu 28% |
| /jobs/sous-chef/ | Waste as a percentage of purchases | — | Hao hụt tính theo phần trăm giá trị hàng nhập |
| /jobs/sous-chef/ | Average ticket time during peak service | — | Thời gian ra món trung bình trong giờ cao điểm |
| /jobs/sous-chef/ | Guest food-quality scores and complaint rate | — | Điểm đánh giá chất lượng món ăn của khách và tỷ lệ phàn nàn |
| /jobs/sous-chef/ | Kitchen team retention and training sign-offs | — | Tỷ lệ giữ chân nhân viên bếp và số lượt xác nhận hoàn thành đào tạo |
| /jobs/sous-chef/ | heading: What we are looking for | — | Ứng viên chúng tôi tìm kiếm |
| /jobs/sous-chef/ | Vietnamese nationality — we do not sponsor work permits for this role. | — | Quốc tịch Việt Nam — chúng tôi không bảo lãnh giấy phép lao động cho vị trí này. |
| /jobs/sous-chef/ | 2+ years as a Sous Chef, Junior Sous Chef or Head Pizza Chef in a high-volume, quality-driven kitchen. | — | Ít nhất 2 năm làm Sous Chef, Junior Sous Chef hoặc Head Pizza Chef tại một bếp đông khách, đề cao chất lượng. |
| /jobs/sous-chef/ | Hands-on artisanal dough experience: long or cold fermentation and high-hydration doughs. | — | Có kinh nghiệm thực tế với bột thủ công: bột ủ lâu hoặc ủ lạnh và bột có tỷ lệ nước cao (high-hydration). |
| /jobs/sous-chef/ | Wood-fired or high-heat deck oven experience. | — | Có kinh nghiệm với lò củi hoặc lò sàn (deck oven) nhiệt độ cao. |
| /jobs/sous-chef/ | Able to run prep lists, manage food cost, and stay composed through a full rush. | — | Có khả năng lập danh sách sơ chế, quản lý chi phí thực phẩm và giữ bình tĩnh suốt giờ cao điểm. |
| /jobs/sous-chef/ | Working English, spoken: you speak with the owner in English every day. | — | Tiếng Anh giao tiếp, nói được: bạn trao đổi với chủ nhà hàng bằng tiếng Anh mỗi ngày. |
| /jobs/sous-chef/ | heading: Nice to have | — (word for word in the Pizzaiolo’s description) | Ưu tiên |
| /jobs/sous-chef/ | Neapolitan, Roman al taglio, New York or sourdough specialisation. | — | Chuyên về pizza Neapolitan, Roman al taglio, New York hoặc bột chua (sourdough). |
| /jobs/sous-chef/ | Experience opening a venue or launching a new menu. | — | Có kinh nghiệm khai trương nhà hàng hoặc ra mắt thực đơn mới. |
| /jobs/sous-chef/ | Vietnamese food safety certification. | — | Có chứng nhận an toàn thực phẩm của Việt Nam. |
| /jobs/sous-chef/ | heading: Schedule | — (word for word in the Pizzaiolo’s description) | Lịch làm việc |
| /jobs/sous-chef/ | Six shifts a week, 48 hours maximum, one rostered day off. Split shifts, evenings, weekends and public holidays are part of the job. | — | Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch phân công. Ca gãy, ca tối, cuối tuần và ngày lễ là một phần của công việc. |
| /jobs/sous-chef/ | heading: Pay and benefits | — (word for word in the Pizzaiolo’s description) | Lương và phúc lợi |
| /jobs/sous-chef/ | heading: Pay | — (word for word in the Pizzaiolo’s description) | Mức lương |
| /jobs/sous-chef/ | **Pay:** 25,000,000 VND gross per month. | — | **Thu nhập:** 25.000.000 VNĐ gross/tháng. |
| /jobs/sous-chef/ | **Service charge & tips:** 2,000,000 – 4,000,000 VND per month from the venue’s 5% service charge and BOH tip pool, paid quarterly, starting once we open. | — (word for word in the Pizzaiolo’s description) | **Phí phục vụ & tip:** 2.000.000 – 4.000.000 VNĐ/tháng (từ 5% phí phục vụ của nhà hàng và quỹ tip của bộ phận bếp), chi trả theo quý, bắt đầu khi nhà hàng mở cửa. |
| /jobs/sous-chef/ | **Tết bonus** according to company policy. | — | **Thưởng Tết** theo chính sách công ty. |
| /jobs/sous-chef/ | **Annual salary review** based on performance. | — | **Xét tăng lương hằng năm** dựa trên hiệu suất làm việc. |
| /jobs/sous-chef/ | **A typical month:** 27,000,000 – 29,000,000 VND once service charge is included. | — | **Một tháng thông thường:** 27.000.000 – 29.000.000 VNĐ (đã bao gồm phí phục vụ). |
| /jobs/sous-chef/ | **Probation:** 30 days at 85% of pay. | — | **Thử việc:** 30 ngày, hưởng 85% thu nhập. |
| /jobs/sous-chef/ | heading: Benefits | — (word for word in the Pizzaiolo’s description) | Phúc lợi |
| /jobs/sous-chef/ | Full employer contribution to compulsory Social, Health and Unemployment Insurance (BHXH, BHYT, BHTN) from the start of your labour contract. | — (word for word in the Pizzaiolo’s description) | Công ty đóng đầy đủ phần của người sử dụng lao động cho BHXH, BHYT, BHTN bắt buộc kể từ khi hợp đồng lao động bắt đầu. |
| /jobs/sous-chef/ | 12 days paid annual leave a year, plus 1 additional day per 3 years of service, subject to company policy. | — (word for word in the Pizzaiolo’s description) | 12 ngày phép năm có lương, cộng 1 ngày cho mỗi 3 năm làm việc (theo chính sách công ty). |
| /jobs/sous-chef/ | 11 paid public holidays a year including Tết. Holiday work is paid at statutory premium rates. | — (word for word in the Pizzaiolo’s description) | 11 ngày nghỉ lễ, Tết có hưởng lương trong năm. Làm việc vào ngày lễ được trả lương theo mức quy định của pháp luật. |
| /jobs/sous-chef/ | Overtime paid in accordance with Vietnamese labour law and company policy. | — (word for word in the Pizzaiolo’s description) | Lương làm thêm giờ được chi trả theo quy định của Bộ luật Lao động và chính sách công ty. |
| /jobs/sous-chef/ | A staff meal cooked by our kitchen before dinner service. | — (word for word in the Pizzaiolo’s description) | Bữa ăn nhân viên do bếp chuẩn bị trước giờ phục vụ bữa tối. |
| /jobs/sous-chef/ | Sol T-shirts provided. Our dress code is black; the T-shirt is not required to start. | — (word for word in the Pizzaiolo’s description) | Được cấp áo phông Sol. Quy định trang phục là màu đen; không bắt buộc mặc áo phông Sol ngay khi mới bắt đầu. |
| /jobs/sous-chef/ | Staff dining discount across Sol and ASU House Bakery. | — (word for word in the Pizzaiolo’s description) | Giảm giá nhân viên khi dùng bữa tại Sol và ASU House Bakery. |
| /jobs/sous-chef/ | heading: How to apply | — (word for word in the Pizzaiolo’s description) | Cách thức ứng tuyển |
| /jobs/sous-chef/ | Applications close Sunday 20 December 2026. Start: immediately. The exact date is in your offer letter. Please don’t hand in your notice at your current job until you have it. | — | Hạn chót nhận hồ sơ: Chủ nhật, ngày 20 tháng 12 năm 2026. Bắt đầu: đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/sous-chef/ | Send to jobs@sol.pizza with the subject line “Sous Chef — [Your name]”: | — | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Sous Chef — [Tên của bạn]”, bao gồm: |
| /jobs/sous-chef/ | Your CV. | — (word for word in the Pizzaiolo’s description) | Sơ yếu lý lịch (CV) của bạn. |
| /jobs/sous-chef/ | Two or three sentences in English on your current dough spec: flour, hydration, fermentation schedule. | — | Đoạn ngắn (2–3 câu), viết bằng tiếng Anh, về công thức bột bạn đang dùng: loại bột, tỷ lệ nước (hydration) và lịch ủ bột. |
| /jobs/sous-chef/ | Call or Zalo: 0866 161 600. | — | Gọi hoặc Zalo: 0866 161 600. |
| /jobs/sous-chef/ | heading: Our process | — (word for word in the Pizzaiolo’s description) | Quy trình tuyển dụng |
| /jobs/sous-chef/ | Application review within 5 working days → 30-minute conversation at Sol → paid trial shift → offer. We reply to every applicant. | — | Xét duyệt hồ sơ trong vòng 5 ngày làm việc → Trao đổi 30 phút tại Sol → Buổi làm thử (trial shift) có trả lương → Đưa ra đề nghị tuyển dụng. Chúng tôi phản hồi tất cả các ứng viên. |

### The Pizza Chef’s page

New (`build/jobs/pizza-chef.md`, 89 lines), built on the Pizzaiolo’s description: the work, the oven and most of the pay and benefits are the same, so many lines are marked “word for word”.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/pizza-chef/ | page title: Pizza Chef — Sol, Tây Hồ | — | Pizza Chef (Bếp pizza) — Sol, Tây Hồ |
| /jobs/pizza-chef/ | meta description: Pizza Chef at Sol, Tây Hồ, Hanoi. Pay 11,000,000–14,000,000 VND a month, plus service charge and tips, est. 2,000,000–4,000,000 VND a month. Applications close 20 December 2026. | — | Tuyển Pizza Chef (Bếp pizza) tại Sol, Tây Hồ, Hà Nội. Thu nhập 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |
| /jobs/pizza-chef/ | share card (Vietnamese only) | — | Tuyển Pizza Chef — Sol, Tây Hồ · Thu nhập 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |
| /jobs/pizza-chef/ | the facts the build adds: Service charge & tips · Est. 2,000,000 – 4,000,000 VND per month, starting once we open · Typical monthly total · 13,000,000 – 18,000,000 VND | — | Phí phục vụ & tip · Ước tính 2.000.000 – 4.000.000 VNĐ/tháng, bắt đầu khi nhà hàng mở cửa · Tổng thu nhập hằng tháng (ước tính) · 13.000.000 – 18.000.000 VNĐ |
| /jobs/ | the card: Openings: 2 · Run the oven: dough, stretch, bake, and a station that stays clean and consistent all night. · Pay 11,000,000–14,000,000 VND gross a month | — | Số lượng: 2 · Phụ trách lò nướng: làm bột, kéo bột, nướng bánh, và một trạm luôn sạch sẽ, ổn định suốt cả buổi tối. · Thu nhập 11.000.000 – 14.000.000 VNĐ gross/tháng |
| /jobs/ | the card’s title in the Vietnamese view, and the Vietnamese title under the English one in the English view | — | Pizza Chef (Bếp pizza) · Bếp pizza |
| /jobs/ | the card’s links, for screen readers only: Read the role: Pizza Chef · Apply: Pizza Chef | — | Xem mô tả công việc: Pizza Chef (Bếp pizza) · Ứng tuyển: Pizza Chef (Bếp pizza) |
| /jobs/pizza-chef/ | the Apply email’s question: On your busiest night, how many pizzas did you make, in what oven, and at about what deck temperature? | — | Đêm đông nhất, bạn ra bao nhiêu bánh, bằng lò gì, nhiệt độ mặt lò khoảng bao nhiêu? |
| /jobs/pizza-chef/ | under the Apply buttons: No email app? Send your CV to jobs@sol.pizza with the subject “Pizza Chef — [Your name]”. | — | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Pizza Chef — [Tên của bạn]”. |
| /jobs/pizza-chef/ | title: Pizza Chef | — | Pizza Chef (Bếp pizza) |
| /jobs/pizza-chef/ | Kitchen · Full-time · Tây Hồ, Hanoi | — (word for word in the Pizzaiolo’s description) | Bếp · Toàn thời gian · Tây Hồ, Hà Nội |
| /jobs/pizza-chef/ | fact: Reports to · Sous Chef | — | Báo cáo cho · Bếp phó |
| /jobs/pizza-chef/ | fact: Openings · 2 | — (word for word in the Pizzaiolo’s description) | Số lượng tuyển · 2 |
| /jobs/pizza-chef/ | fact: Pay · 11,000,000 – 14,000,000 VND gross per month, set on experience | — | Thu nhập · 11.000.000 – 14.000.000 VNĐ gross/tháng, tùy kinh nghiệm |
| /jobs/pizza-chef/ | fact: Hours · Six shifts a week, 48 hours maximum, one rostered day off | — (word for word in the Pizzaiolo’s description) | Giờ làm · Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch |
| /jobs/pizza-chef/ | fact: Applications close · Sunday 20 December 2026 | — | Hạn nộp hồ sơ · Chủ nhật 20/12/2026 |
| /jobs/pizza-chef/ | fact: Start · Immediately. The exact date is in your offer letter. | — | Ngày bắt đầu · Đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. |
| /jobs/pizza-chef/ | **You run the oven. Dough, stretch, bake, and a station that stays clean and consistent all night.** | — | **Bạn phụ trách lò nướng. Làm bột, kéo bột, nướng bánh, và một trạm luôn sạch sẽ, ổn định suốt cả buổi tối.** |
| /jobs/pizza-chef/ | heading: The role in short | — (word for word in the Pizzaiolo’s description) | Tóm tắt vị trí |
| /jobs/pizza-chef/ | Pizza is the heart of Sol, and you are the person who puts it on the plate. You work the pizza station and our Pavesi oven under the Sous Chef, who owns the dough programme. We are hiring two of you, so the oven is covered every night we trade. Joining now means joining before we open: you are on the line for the first test bakes, the pre-opening nights and training week, and the way we stretch, top and bake is set with you rather than handed to you. | — | Pizza là trái tim của Sol, và bạn là người đưa pizza lên đĩa. Bạn làm việc tại trạm pizza và lò Pavesi dưới sự điều hành của Bếp phó — người phụ trách chương trình bột. Chúng tôi tuyển hai người để lò luôn có người đứng vào mọi buổi tối nhà hàng hoạt động. Gia nhập lúc này nghĩa là bạn tham gia trước khi nhà hàng khai trương: bạn có mặt từ những mẻ nướng thử đầu tiên, các buổi tối chạy thử và tuần đào tạo, và cách chúng tôi kéo bột, rắc nhân và nướng bánh sẽ được xây dựng cùng bạn thay vì chỉ giao lại cho bạn. |
| /jobs/pizza-chef/ | **Make and manage dough** to Sol’s spec, which blends in wholewheat, rye and ancient grains. | — | **Làm và quản lý bột** theo tiêu chuẩn của Sol, có phối trộn bột mì nguyên cám, bột lúa mạch đen và các loại ngũ cốc cổ (ancient grains). |
| /jobs/pizza-chef/ | **Stretch, top and bake** on the Pavesi oven. | — | **Kéo bột, rắc nhân và nướng** trên lò Pavesi. |
| /jobs/pizza-chef/ | **Prep toppings and sauces.** | — | **Sơ chế nhân và sốt.** |
| /jobs/pizza-chef/ | **Count the pizza station** daily. | — | **Kiểm đếm trạm pizza** mỗi ngày. |
| /jobs/pizza-chef/ | **Keep the food-safety routines.** | — | **Duy trì các quy trình an toàn thực phẩm.** |
| /jobs/pizza-chef/ | heading: Responsibilities | — (word for word in the Pizzaiolo’s description) | Trách nhiệm cụ thể |
| /jobs/pizza-chef/ | heading: The oven | — (word for word in the Pizzaiolo’s description) | Lò nướng |
| /jobs/pizza-chef/ | Bring the Pavesi oven up to temperature before service, following the fire-up routine in our oven SOP, and log the temperature at the set points in the shift. | — (word for word in the Pizzaiolo’s description) | Làm nóng lò Pavesi đến nhiệt độ yêu cầu trước giờ phục vụ theo quy trình trong SOP lò, và ghi nhiệt độ tại các mốc quy định trong ca. |
| /jobs/pizza-chef/ | Manage the heat through service — fuel, flame and floor temperature — so the last pizza bakes like the first; turn and move pizzas so they colour evenly. | — (word for word in the Pizzaiolo’s description) | Kiểm soát nhiệt suốt ca — nhiên liệu, ngọn lửa và nhiệt độ mặt lò — để chiếc pizza cuối cùng chín như chiếc đầu tiên; xoay và dịch chuyển bánh để pizza vàng đều. |
| /jobs/pizza-chef/ | Shut the oven down and clean it at close, log it, and report any fault, crack or unusual smoke to the Sous Chef the same night. | — | Tắt và vệ sinh lò khi đóng ca, ghi sổ, và báo cho Bếp phó ngay trong tối đó mọi hư hỏng, vết nứt hoặc khói bất thường. |
| /jobs/pizza-chef/ | heading: Dough and prep | — (word for word in the Pizzaiolo’s description) | Bột và sơ chế |
| /jobs/pizza-chef/ | Make the dough to Sol’s spec, which blends in wholewheat, rye and ancient grains: mix, ball, proof and store it at the spec’s weights, temperatures and times, and rotate it first in, first out. | — | Làm bột theo tiêu chuẩn của Sol, có phối trộn bột mì nguyên cám, bột lúa mạch đen và các loại ngũ cốc cổ: trộn, chia, ủ và bảo quản bột đúng trọng lượng, nhiệt độ và thời gian trong tiêu chuẩn, và xoay vòng theo nguyên tắc nhập trước, dùng trước. |
| /jobs/pizza-chef/ | Prep and portion toppings, sauces and cheeses to the spec sheet; label and date everything that goes into the fridge. | — (word for word in the Pizzaiolo’s description) | Sơ chế và định lượng nhân, sốt và phô mai theo bảng tiêu chuẩn; dán nhãn và ghi ngày cho mọi thứ cho vào tủ lạnh. |
| /jobs/pizza-chef/ | Check the dough and topping count against the night’s covers before service, and flag a shortfall early, not at 20:00. | — (word for word in the Pizzaiolo’s description) | Đối chiếu số bột và nhân với lượng khách dự kiến trước giờ phục vụ, và báo thiếu sớm — không đợi đến 20:00. |
| /jobs/pizza-chef/ | heading: Service | — (word for word in the Pizzaiolo’s description) | Phục vụ |
| /jobs/pizza-chef/ | Stretch by hand, top and bake every pizza to spec — size, weight, topping portions and bake colour. | — (word for word in the Pizzaiolo’s description) | Kéo bột bằng tay, rắc nhân và nướng từng chiếc pizza đúng tiêu chuẩn — kích thước, trọng lượng, định lượng nhân và độ vàng. |
| /jobs/pizza-chef/ | Call times to the pass and keep pizzas moving with the rest of the table’s order. | — (word for word in the Pizzaiolo’s description) | Báo thời gian cho khu pass và giữ pizza ra cùng nhịp với các món khác của bàn. |
| /jobs/pizza-chef/ | Hold the standard when the tickets stack up: no short-cut stretch, no pale base, no pizza you would not eat yourself. | — (word for word in the Pizzaiolo’s description) | Giữ tiêu chuẩn khi order dồn: không kéo bột ẩu, không để đế nhợt, không ra chiếc pizza mà chính bạn không muốn ăn. |
| /jobs/pizza-chef/ | heading: Food safety and the station | — (word for word in the Pizzaiolo’s description) | An toàn thực phẩm và trạm |
| /jobs/pizza-chef/ | Follow our hygiene, labelling and temperature SOPs on your station every shift. | — (word for word in the Pizzaiolo’s description) | Tuân thủ các SOP về vệ sinh, dán nhãn và nhiệt độ tại trạm của bạn trong mọi ca. |
| /jobs/pizza-chef/ | Keep raw and ready-to-eat food apart, and know the allergens in every pizza on the menu. | — (word for word in the Pizzaiolo’s description) | Tách riêng thực phẩm sống và thực phẩm ăn liền, và nắm rõ chất gây dị ứng trong từng loại pizza trên thực đơn. |
| /jobs/pizza-chef/ | Clean as you go and hand the station over clean at close, checked against the kitchen closing checklist. | — (word for word in the Pizzaiolo’s description) | Dọn dẹp liên tục trong ca và bàn giao trạm sạch sẽ khi đóng ca, đối chiếu theo checklist đóng bếp. |
| /jobs/pizza-chef/ | heading: Stock and waste | — (word for word in the Pizzaiolo’s description) | Tồn kho và hao hụt |
| /jobs/pizza-chef/ | Count the pizza station every night — dough and toppings — and write down what the next day needs. | — | Kiểm đếm trạm pizza mỗi tối — bột và nhân — và ghi lại nhu cầu cho ngày hôm sau. |
| /jobs/pizza-chef/ | Log every dough ball and topping you throw away, and why. | — (word for word in the Pizzaiolo’s description) | Ghi lại mọi viên bột và phần nhân bạn bỏ đi, kèm lý do. |
| /jobs/pizza-chef/ | Help check deliveries for the pizza station against the order — quantity, temperature and dates. | — (word for word in the Pizzaiolo’s description) | Hỗ trợ kiểm tra hàng nhập cho trạm pizza so với đơn đặt hàng — số lượng, nhiệt độ và hạn dùng. |
| /jobs/pizza-chef/ | heading: The team, and the weeks before we open | — (word for word in the Pizzaiolo’s description) | Đội ngũ, và những tuần trước khai trương |
| /jobs/pizza-chef/ | Before opening: learn the pizza menu and its spec sheets, bake the test services, and help set up the station and the stores. | — (word for word in the Pizzaiolo’s description) | Trước khai trương: học thực đơn pizza và bảng tiêu chuẩn, nướng các ca chạy thử, và giúp chuẩn bị trạm và kho. |
| /jobs/pizza-chef/ | Work our pre-opening nights and training week. | — (word for word in the Pizzaiolo’s description) | Làm việc trong các buổi tối chạy thử trước khai trương và tuần đào tạo. |
| /jobs/pizza-chef/ | Train the second Pizza Chef and a Commis on the oven, so it is never one person’s secret. | — | Đào tạo Pizza Chef thứ hai và một Commis cách vận hành lò, để lò không bao giờ là “bí mật” của riêng một người. |
| /jobs/pizza-chef/ | Help the line when the pizza station is quiet: plate, run and clean. | — (word for word in the Pizzaiolo’s description) | Hỗ trợ line khi trạm pizza vắng: bày món, chuyển món và dọn dẹp. |
| /jobs/pizza-chef/ | heading: First 90 days | — (word for word in the Pizzaiolo’s description) | 90 ngày đầu tiên |
| /jobs/pizza-chef/ | **Days 1–30.** You can fire up, run and shut down the oven alone to the SOP, make the dough to Sol’s spec, and make every pizza on the menu to its spec sheet. You have baked through our test services, pre-opening nights and training week, and the oven and dough logs are complete for every shift you worked. | — | **Ngày 1–30.** Bạn có thể tự làm nóng, vận hành và tắt lò theo SOP, làm bột đúng tiêu chuẩn của Sol, và làm mọi loại pizza trên thực đơn đúng bảng tiêu chuẩn. Bạn đã nướng qua các ca chạy thử, các buổi tối trước khai trương và tuần đào tạo; nhật ký lò và nhật ký bột đầy đủ cho mọi ca bạn làm. |
| /jobs/pizza-chef/ | **Days 31–60.** The pizza station runs through our opening weeks without the Sous Chef stepping in. Pizzas re-fired or sent back stay under 2% of pizzas sold, counted weekly. | — | **Ngày 31–60.** Trạm pizza vận hành suốt những tuần đầu khai trương mà Bếp phó không cần can thiệp. Số pizza phải nướng lại hoặc bị trả lại dưới 2% số pizza bán ra, thống kê hằng tuần. |
| /jobs/pizza-chef/ | **Days 61–90.** You have trained a Commis to cover the oven, signed off by the Sous Chef. You have proposed one change — to prep, dough waste or bake consistency — and it is in use. | — | **Ngày 61–90.** Bạn đã đào tạo một Commis có thể thay bạn đứng lò, được Bếp phó xác nhận. Bạn đã đề xuất một thay đổi — về sơ chế, hao hụt bột hoặc độ đồng đều khi nướng — và thay đổi đó đang được áp dụng. |
| /jobs/pizza-chef/ | heading: How we measure | — (word for word in the Pizzaiolo’s description) | Tiêu chí đánh giá |
| /jobs/pizza-chef/ | **Bake to spec:** pizzas re-fired or sent back under 2% of pizzas sold, counted weekly. | — (word for word in the Pizzaiolo’s description) | **Nướng đúng tiêu chuẩn:** pizza phải nướng lại hoặc bị trả lại dưới 2% số pizza bán ra, thống kê hằng tuần. |
| /jobs/pizza-chef/ | **Ticket time:** ticket-to-pass time on pizzas in peak service, tracked weekly against the target the Sous Chef sets. | — | **Thời gian ra món:** thời gian từ lúc nhận order đến khi pizza ra pass trong giờ cao điểm, theo dõi hằng tuần so với mục tiêu do Bếp phó đặt. |
| /jobs/pizza-chef/ | **Logs:** oven temperature and dough logs complete on 100% of shifts. | — (word for word in the Pizzaiolo’s description) | **Nhật ký:** nhật ký nhiệt độ lò và nhật ký bột đầy đủ trong 100% số ca. |
| /jobs/pizza-chef/ | **Waste:** every dough ball and topping thrown away is logged; dough waste tracked weekly and trending down. | — (word for word in the Pizzaiolo’s description) | **Hao hụt:** mọi viên bột và phần nhân bị bỏ đi đều được ghi lại; hao hụt bột theo dõi hằng tuần và giảm dần. |
| /jobs/pizza-chef/ | **Food safety:** no critical finding on the pizza station in any food-safety check or inspection. | — (word for word in the Pizzaiolo’s description) | **An toàn thực phẩm:** không có lỗi nghiêm trọng nào tại trạm pizza trong bất kỳ đợt kiểm tra an toàn thực phẩm nào. |
| /jobs/pizza-chef/ | heading: Essential | — (word for word in the Pizzaiolo’s description) | Yêu cầu bắt buộc |
| /jobs/pizza-chef/ | Has worked a pizza station or a Western kitchen station, on a wood, gas or electric oven. | — | Đã từng làm ở trạm pizza hoặc một trạm trong bếp Âu, dùng lò củi, lò gas hoặc lò điện. |
| /jobs/pizza-chef/ | Reliable and on time. | — | Đúng giờ và đáng tin cậy. |
| /jobs/pizza-chef/ | Follows recipes and procedures exactly. | — | Làm chính xác theo công thức và quy trình. |
| /jobs/pizza-chef/ | Six shifts a week with evenings, weekends and public holidays. | — | Làm sáu ca mỗi tuần, gồm cả buổi tối, cuối tuần và ngày lễ. |
| /jobs/pizza-chef/ | Will complete the food-handler health check and food-safety training. | — | Sẵn sàng khám sức khỏe cho người chế biến thực phẩm và tham gia tập huấn an toàn thực phẩm. |
| /jobs/pizza-chef/ | Able to start immediately. | — | Có thể đi làm ngay. |
| /jobs/pizza-chef/ | heading: Nice to have | — (word for word in the Pizzaiolo’s description) | Ưu tiên |
| /jobs/pizza-chef/ | Long or cold fermentation dough. | — | Đã làm bột ủ lâu hoặc ủ lạnh. |
| /jobs/pizza-chef/ | High-volume pizza service. | — | Đã làm pizza cho những ca đông khách, số lượng lớn. |
| /jobs/pizza-chef/ | heading: Pay and benefits | — (word for word in the Pizzaiolo’s description) | Lương và phúc lợi |
| /jobs/pizza-chef/ | heading: Pay | — (word for word in the Pizzaiolo’s description) | Mức lương |
| /jobs/pizza-chef/ | **Pay:** 11,000,000 – 14,000,000 VND gross per month, set on experience. | — | **Thu nhập:** 11.000.000 – 14.000.000 VNĐ gross/tháng, tùy kinh nghiệm. |
| /jobs/pizza-chef/ | **Service charge & tips:** 2,000,000 – 4,000,000 VND per month from the venue’s 5% service charge and BOH tip pool, paid quarterly, starting once we open. | — (word for word in the Pizzaiolo’s description) | **Phí phục vụ & tip:** 2.000.000 – 4.000.000 VNĐ/tháng (từ 5% phí phục vụ của nhà hàng và quỹ tip của bộ phận bếp), chi trả theo quý, bắt đầu khi nhà hàng mở cửa. |
| /jobs/pizza-chef/ | **Typical monthly total:** 13,000,000 – 18,000,000 VND once the estimated service charge share is included. | — (word for word in the Pizzaiolo’s description) | **Tổng thu nhập hằng tháng (ước tính):** 13.000.000 – 18.000.000 VNĐ (đã bao gồm phần phí phục vụ dự kiến). |
| /jobs/pizza-chef/ | 13-month bonus according to company KPIs. | — (word for word in the Pizzaiolo’s description) | Thưởng tháng 13 dựa theo chỉ số KPI của công ty. |
| /jobs/pizza-chef/ | Tết bonus according to company policy. | — | Thưởng Tết theo chính sách công ty. |
| /jobs/pizza-chef/ | Annual salary review based on performance. | — (word for word in the Pizzaiolo’s description) | Xét tăng lương hằng năm dựa trên hiệu suất làm việc. |
| /jobs/pizza-chef/ | **Probation:** 60 days at 85% of pay. | — | **Thử việc:** 60 ngày, hưởng 85% thu nhập. |
| /jobs/pizza-chef/ | heading: Benefits | — (word for word in the Pizzaiolo’s description) | Phúc lợi |
| /jobs/pizza-chef/ | Full employer contribution to compulsory Social, Health and Unemployment Insurance (BHXH, BHYT, BHTN) from the start of your labour contract. | — (word for word in the Pizzaiolo’s description) | Công ty đóng đầy đủ phần của người sử dụng lao động cho BHXH, BHYT, BHTN bắt buộc kể từ khi hợp đồng lao động bắt đầu. |
| /jobs/pizza-chef/ | 12 days paid annual leave a year, plus 1 additional day per 3 years of service, subject to company policy. | — (word for word in the Pizzaiolo’s description) | 12 ngày phép năm có lương, cộng 1 ngày cho mỗi 3 năm làm việc (theo chính sách công ty). |
| /jobs/pizza-chef/ | 11 paid public holidays a year including Tết. Holiday work is paid at statutory premium rates. | — (word for word in the Pizzaiolo’s description) | 11 ngày nghỉ lễ, Tết có hưởng lương trong năm. Làm việc vào ngày lễ được trả lương theo mức quy định của pháp luật. |
| /jobs/pizza-chef/ | Overtime paid in accordance with Vietnamese labour law and company policy. | — (word for word in the Pizzaiolo’s description) | Lương làm thêm giờ được chi trả theo quy định của Bộ luật Lao động và chính sách công ty. |
| /jobs/pizza-chef/ | A staff meal cooked by our kitchen before dinner service. | — (word for word in the Pizzaiolo’s description) | Bữa ăn nhân viên do bếp chuẩn bị trước giờ phục vụ bữa tối. |
| /jobs/pizza-chef/ | Sol T-shirts provided. Our dress code is black; the T-shirt is not required to start. | — (word for word in the Pizzaiolo’s description) | Được cấp áo phông Sol. Quy định trang phục là màu đen; không bắt buộc mặc áo phông Sol ngay khi mới bắt đầu. |
| /jobs/pizza-chef/ | Staff dining discount across Sol and ASU House Bakery. | — (word for word in the Pizzaiolo’s description) | Giảm giá nhân viên khi dùng bữa tại Sol và ASU House Bakery. |
| /jobs/pizza-chef/ | heading: Schedule | — (word for word in the Pizzaiolo’s description) | Lịch làm việc |
| /jobs/pizza-chef/ | Six shifts a week, 48 hours maximum, one rostered day off. We trade in the evening, Tuesday to Sunday, so kitchen shifts start in the afternoon for prep and run until the kitchen is closed down: this is evening, weekend and public-holiday work, including Tết trading, with split shifts if we later open for lunch. Daytime hours for set-up, test services and training until we open. | — (word for word in the Pizzaiolo’s description) | Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch phân công. Nhà hàng hoạt động vào buổi tối, từ thứ Ba đến Chủ nhật, nên ca bếp bắt đầu từ buổi chiều để sơ chế và kéo dài đến khi đóng bếp: công việc bao gồm các ca tối, cuối tuần và ngày lễ (bao gồm cả dịp Tết), và có thể có ca gãy nếu sau này nhà hàng mở thêm bữa trưa. Trước khai trương, giờ làm ban ngày dành cho công tác chuẩn bị, chạy thử và đào tạo. |
| /jobs/pizza-chef/ | heading: How to apply | — (word for word in the Pizzaiolo’s description) | Cách thức ứng tuyển |
| /jobs/pizza-chef/ | Applications close Sunday 20 December 2026. Start: immediately. The exact date is in your offer letter. Please don’t hand in your notice at your current job until you have it. | — | Hạn chót nhận hồ sơ: Chủ nhật, ngày 20 tháng 12 năm 2026. Bắt đầu: đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/pizza-chef/ | Send to jobs@sol.pizza with the subject line “Pizza Chef — [Your name]”: | — | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Pizza Chef — [Tên của bạn]”, bao gồm: |
| /jobs/pizza-chef/ | Your CV. | — (word for word in the Pizzaiolo’s description) | Sơ yếu lý lịch (CV) của bạn. |
| /jobs/pizza-chef/ | Your answer, in Vietnamese or English, to this question: On your busiest night, how many pizzas did you make, in what oven, and at about what deck temperature? | — | Câu trả lời của bạn, bằng tiếng Việt hoặc tiếng Anh, cho câu hỏi: Đêm đông nhất, bạn ra bao nhiêu bánh, bằng lò gì, nhiệt độ mặt lò khoảng bao nhiêu? |
| /jobs/pizza-chef/ | Call or Zalo: 0866 161 600. | — | Gọi hoặc Zalo: 0866 161 600. |
| /jobs/pizza-chef/ | heading: Our process | — (word for word in the Pizzaiolo’s description) | Quy trình tuyển dụng |
| /jobs/pizza-chef/ | Application review within 5 working days → 30-minute conversation at Sol → paid trial shift in our kitchen → offer. We reply to every applicant. | — | Xét duyệt hồ sơ trong vòng 5 ngày làm việc → Trao đổi 30 phút tại Sol → Buổi làm thử (trial shift) có trả lương tại bếp của chúng tôi → Đưa ra đề nghị tuyển dụng. Chúng tôi phản hồi tất cả các ứng viên. |

### The Commis’s page

New (`build/jobs/commis.md`, 86 lines), built on the Line Cook’s and the Kitchen Porter’s descriptions.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/commis/ | page title: Commis — Sol, Tây Hồ | — | Commis (Phụ bếp) — Sol, Tây Hồ |
| /jobs/commis/ | meta description: Commis at Sol, Tây Hồ, Hanoi. Pay 7,000,000–9,000,000 VND a month, plus service charge and tips, est. 2,000,000–4,000,000 VND a month. Applications close 20 December 2026. | — | Tuyển Commis (Phụ bếp) tại Sol, Tây Hồ, Hà Nội. Thu nhập 7–9 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |
| /jobs/commis/ | share card (Vietnamese only) | — | Tuyển Commis — Sol, Tây Hồ · Thu nhập 7–9 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 20/12/2026. |
| /jobs/commis/ | the facts the build adds: Service charge & tips · Est. 2,000,000 – 4,000,000 VND per month, starting once we open · Typical monthly total · 9,000,000 – 13,000,000 VND | — | Phí phục vụ & tip · Ước tính 2.000.000 – 4.000.000 VNĐ/tháng, bắt đầu khi nhà hàng mở cửa · Tổng thu nhập hằng tháng (ước tính) · 9.000.000 – 13.000.000 VNĐ |
| /jobs/ | the card: Openings: 2 · Prep, set up stations and back up the line, and learn an Italian kitchen from its first day. · Pay 7,000,000–9,000,000 VND gross a month | — | Số lượng: 2 · Sơ chế, set up các trạm và hỗ trợ line, và học một căn bếp Ý ngay từ ngày đầu tiên bếp hoạt động. · Thu nhập 7.000.000 – 9.000.000 VNĐ gross/tháng |
| /jobs/ | the card’s title in the Vietnamese view, and the Vietnamese title under the English one in the English view | — | Commis (Phụ bếp) · Phụ bếp |
| /jobs/ | the card’s links, for screen readers only: Read the role: Commis · Apply: Commis | — | Xem mô tả công việc: Commis (Phụ bếp) · Ứng tuyển: Commis (Phụ bếp) |
| /jobs/commis/ | the Apply email’s question: Which prep job are you fastest and most accurate at, and how much do you get through in a shift? | — | Việc sơ chế nào bạn làm nhanh và chuẩn nhất? Một ca bạn làm được khoảng bao nhiêu? |
| /jobs/commis/ | under the Apply buttons: No email app? Send your CV to jobs@sol.pizza with the subject “Commis — [Your name]”. | — | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Commis — [Tên của bạn]”. |
| /jobs/commis/ | title: Commis | — | Commis (Phụ bếp) |
| /jobs/commis/ | Kitchen · Full-time · Tây Hồ, Hanoi | — (word for word in the Pizzaiolo’s description) | Bếp · Toàn thời gian · Tây Hồ, Hà Nội |
| /jobs/commis/ | fact: Reports to · Sous Chef | — | Báo cáo cho · Bếp phó |
| /jobs/commis/ | fact: Openings · 2 | — (word for word in the Pizzaiolo’s description) | Số lượng tuyển · 2 |
| /jobs/commis/ | fact: Pay · 7,000,000 – 9,000,000 VND gross per month, set on experience | — | Thu nhập · 7.000.000 – 9.000.000 VNĐ gross/tháng, tùy kinh nghiệm |
| /jobs/commis/ | fact: Hours · Six shifts a week, 48 hours maximum, one rostered day off | — (word for word in the Pizzaiolo’s description) | Giờ làm · Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch |
| /jobs/commis/ | fact: Applications close · Sunday 20 December 2026 | — | Hạn nộp hồ sơ · Chủ nhật 20/12/2026 |
| /jobs/commis/ | fact: Start · Immediately. The exact date is in your offer letter. | — | Ngày bắt đầu · Đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. |
| /jobs/commis/ | **You prep, set up stations and back up the line, and you learn an Italian kitchen from its first day.** | — | **Bạn sơ chế, set up các trạm và hỗ trợ line, và học một căn bếp Ý ngay từ ngày đầu tiên bếp hoạt động.** |
| /jobs/commis/ | heading: The role in short | — (word for word in the Pizzaiolo’s description) | Tóm tắt vị trí |
| /jobs/commis/ | You work in our kitchen under the Sous Chef, alongside the Pizza Chefs and the Steward. Your day starts with the prep and the mise en place, and in service you back up whichever station needs you. We are hiring two, and both of you will learn more than one station, so the kitchen never depends on one person being in. Joining now means joining before we open: you prep for the test services and learn the recipe cards with us. | — | Bạn làm việc trong bếp của chúng tôi dưới sự điều hành của Bếp phó, cùng với các Pizza Chef và Steward. Ngày làm việc của bạn bắt đầu với sơ chế và mise en place, và trong giờ phục vụ bạn hỗ trợ bất kỳ trạm nào cần đến bạn. Chúng tôi tuyển hai người, và cả hai sẽ học nhiều hơn một trạm để bếp không bao giờ phụ thuộc vào một người. Gia nhập lúc này nghĩa là bạn tham gia trước khi nhà hàng khai trương: bạn sơ chế cho các ca chạy thử và học thẻ công thức cùng chúng tôi. |
| /jobs/commis/ | **Prep and mise en place** to recipe. | — | **Sơ chế và mise en place** đúng công thức. |
| /jobs/commis/ | **Set up and break down stations.** | — | **Set up và thu dọn các trạm.** |
| /jobs/commis/ | **Support the line** in service. | — | **Hỗ trợ line** trong giờ phục vụ. |
| /jobs/commis/ | **Receive and store deliveries** with labels and FIFO. | — | **Nhận và cất hàng** có dán nhãn, theo nguyên tắc nhập trước, dùng trước (FIFO). |
| /jobs/commis/ | **Keep the cleaning schedule.** | — | **Thực hiện lịch vệ sinh.** |
| /jobs/commis/ | heading: Responsibilities | — (word for word in the Pizzaiolo’s description) | Trách nhiệm cụ thể |
| /jobs/commis/ | heading: Prep | — (word for word in the Line Cook’s description) | Sơ chế |
| /jobs/commis/ | Work through the day’s prep list in order of priority, with clean, even knife work. | — (word for word in the Line Cook’s description) | Làm theo danh sách sơ chế trong ngày theo thứ tự ưu tiên, dùng dao gọn gàng và đều tay. |
| /jobs/commis/ | Make sauces, dressings and bases in the batch sizes and to the specs on the recipe cards. | — (word for word in the Line Cook’s description) | Làm các loại sốt, nước trộn và nền theo đúng mẻ và tiêu chuẩn trên thẻ công thức. |
| /jobs/commis/ | Taste as you go, and tell the Sous Chef when something is off before it goes out. | — | Nếm trong khi làm, và báo Bếp phó khi có gì chưa đúng trước khi món được mang ra. |
| /jobs/commis/ | heading: Stations | — | Các trạm |
| /jobs/commis/ | Set up each station before service to its mise en place list: complete, labelled and checked. | — | Set up từng trạm trước giờ phục vụ theo danh sách mise en place: đầy đủ, có nhãn và được kiểm tra. |
| /jobs/commis/ | Break the stations down after service: food covered, labelled, dated and put away, and the station clean. | — | Thu dọn các trạm sau giờ phục vụ: thực phẩm được đậy kín, dán nhãn, ghi ngày và cất đúng chỗ, trạm sạch sẽ. |
| /jobs/commis/ | Follow the opening and closing checklists, and hand the kitchen over clean. | — | Làm theo checklist mở ca và đóng ca, và bàn giao bếp sạch sẽ. |
| /jobs/commis/ | heading: Service | — (word for word in the Pizzaiolo’s description) | Phục vụ |
| /jobs/commis/ | Back up the line: keep the stations stocked through service so no one runs out mid-rush. | — | Hỗ trợ line: bổ sung nguyên liệu cho các trạm suốt ca để không ai bị hết giữa giờ cao điểm. |
| /jobs/commis/ | Cook to the recipe card whenever you are given a dish — no guessed portions, no plate you would send back yourself. | — | Nấu đúng thẻ công thức mỗi khi được giao một món — không ước chừng định lượng, không ra đĩa mà chính bạn sẽ trả lại. |
| /jobs/commis/ | Listen to the pass and the cooks, and say early when you are falling behind. | — | Lắng nghe khu pass và các đầu bếp, và báo sớm khi bạn bắt đầu bị chậm. |
| /jobs/commis/ | heading: Deliveries and stores | — | Nhận hàng và kho |
| /jobs/commis/ | Receive deliveries and check quantity, temperature and dates against the order. | — | Nhận hàng và kiểm tra số lượng, nhiệt độ và hạn dùng so với đơn đặt hàng. |
| /jobs/commis/ | Label, date and store everything first in, first out (FIFO). | — | Dán nhãn, ghi ngày và cất mọi thứ theo nguyên tắc nhập trước, dùng trước (FIFO). |
| /jobs/commis/ | Keep the dry store, the cold store and the fridges tidy and labelled. | — | Giữ kho khô, kho lạnh và tủ lạnh gọn gàng, có nhãn. |
| /jobs/commis/ | heading: Cleaning and food safety | — | Vệ sinh và an toàn thực phẩm |
| /jobs/commis/ | Work through the cleaning schedule and sign off every task. | — | Thực hiện lịch vệ sinh và ký xác nhận từng việc. |
| /jobs/commis/ | Fill in the fridge temperature logs every shift. | — | Ghi nhật ký nhiệt độ tủ lạnh trong mọi ca. |
| /jobs/commis/ | Keep raw and cooked apart, use the right boards and utensils, and know the allergens in everything you prep. | — | Tách riêng thực phẩm sống và chín, dùng đúng thớt và dụng cụ, và nắm rõ chất gây dị ứng trong mọi thứ bạn sơ chế. |
| /jobs/commis/ | heading: The team, and the weeks before we open | — (word for word in the Pizzaiolo’s description) | Đội ngũ, và những tuần trước khai trương |
| /jobs/commis/ | Before opening: prep for the test services, learn the recipe cards, and help set up the kitchen, the stores and the stations. | — | Trước khai trương: sơ chế cho các ca chạy thử, học thẻ công thức, và giúp chuẩn bị bếp, kho và các trạm. |
| /jobs/commis/ | Work our pre-opening nights and training week. | — (word for word in the Pizzaiolo’s description) | Làm việc trong các buổi tối chạy thử trước khai trương và tuần đào tạo. |
| /jobs/commis/ | Learn the stations one at a time, so you can cover more than one. | — | Học lần lượt từng trạm để có thể đứng thay nhiều hơn một trạm. |
| /jobs/commis/ | heading: First 90 days | — (word for word in the Pizzaiolo’s description) | 90 ngày đầu tiên |
| /jobs/commis/ | **Days 1–30.** You can work through the prep list and set up and break down the stations alone, to the recipe cards and checklists, signed off by the Sous Chef. You have prepped through our test services, pre-opening nights and training week, and your labels and temperature logs are complete every shift. | — | **Ngày 1–30.** Bạn có thể tự làm theo danh sách sơ chế, set up và thu dọn các trạm đúng thẻ công thức và checklist, được Bếp phó xác nhận. Bạn đã sơ chế qua các ca chạy thử, các buổi tối trước khai trương và tuần đào tạo; nhãn và nhật ký nhiệt độ luôn đầy đủ trong mọi ca. |
| /jobs/commis/ | **Days 31–60.** Through our opening weeks the stations are set up and stocked before every service without the Sous Chef stepping in, and every delivery you receive is checked, labelled and stored the same day. | — | **Ngày 31–60.** Suốt những tuần đầu khai trương, các trạm được set up và bổ sung đầy đủ trước mọi ca mà Bếp phó không cần can thiệp, và mọi lô hàng bạn nhận đều được kiểm tra, dán nhãn và cất ngay trong ngày. |
| /jobs/commis/ | **Days 61–90.** You are signed off to cover one station on the line in service. You have proposed one change to prep, waste or set-up, and it is in use. | — | **Ngày 61–90.** Bạn được xác nhận có thể đứng thay một trạm trên line trong giờ phục vụ. Bạn đã đề xuất một thay đổi về sơ chế, hao hụt hoặc cách set up, và thay đổi đó đang được áp dụng. |
| /jobs/commis/ | heading: How we measure | — (word for word in the Pizzaiolo’s description) | Tiêu chí đánh giá |
| /jobs/commis/ | **Mise en place:** stations complete and checked before service on 100% of shifts. | — | **Mise en place:** các trạm đầy đủ và được kiểm tra trước giờ phục vụ trong 100% số ca. |
| /jobs/commis/ | **Prep to spec:** prep the Sous Chef sends back to be redone, tracked weekly. | — | **Sơ chế đúng tiêu chuẩn:** phần sơ chế bị Bếp phó yêu cầu làm lại, theo dõi hằng tuần. |
| /jobs/commis/ | **Food safety:** temperature logs complete on 100% of shifts; every container labelled and dated on spot checks. | — (word for word in the Line Cook’s description) | **An toàn thực phẩm:** nhật ký nhiệt độ đầy đủ trong 100% số ca; mọi hộp đựng đều có nhãn và ngày khi kiểm tra đột xuất. |
| /jobs/commis/ | **Cleaning:** 100% of the cleaning schedule’s tasks signed off. | — | **Vệ sinh:** 100% công việc trong lịch vệ sinh được ký xác nhận. |
| /jobs/commis/ | **Waste:** every item thrown away is logged; waste tracked weekly. | — | **Hao hụt:** mọi thứ bị bỏ đi đều được ghi lại; hao hụt theo dõi hằng tuần. |
| /jobs/commis/ | heading: Essential | — (word for word in the Pizzaiolo’s description) | Yêu cầu bắt buộc |
| /jobs/commis/ | Reliable and on time. | — | Đúng giờ và đáng tin cậy. |
| /jobs/commis/ | Follows recipes and procedures exactly. | — | Làm chính xác theo công thức và quy trình. |
| /jobs/commis/ | Six shifts a week with evenings, weekends and public holidays. | — | Làm sáu ca mỗi tuần, gồm cả buổi tối, cuối tuần và ngày lễ. |
| /jobs/commis/ | Will complete the food-handler health check and food-safety training. | — | Sẵn sàng khám sức khỏe cho người chế biến thực phẩm và tham gia tập huấn an toàn thực phẩm. |
| /jobs/commis/ | Able to start immediately. | — | Có thể đi làm ngay. |
| /jobs/commis/ | heading: Nice to have | — (word for word in the Pizzaiolo’s description) | Ưu tiên |
| /jobs/commis/ | Western kitchen experience is an advantage, and new graduates are welcome. | — | Kinh nghiệm bếp Âu là một lợi thế, và chúng tôi chào đón các bạn sinh viên mới tốt nghiệp. |
| /jobs/commis/ | heading: Pay and benefits | — (word for word in the Pizzaiolo’s description) | Lương và phúc lợi |
| /jobs/commis/ | heading: Pay | — (word for word in the Pizzaiolo’s description) | Mức lương |
| /jobs/commis/ | **Pay:** 7,000,000 – 9,000,000 VND gross per month, set on experience. | — | **Thu nhập:** 7.000.000 – 9.000.000 VNĐ gross/tháng, tùy kinh nghiệm. |
| /jobs/commis/ | **Service charge & tips:** 2,000,000 – 4,000,000 VND per month from the venue’s 5% service charge and BOH tip pool, paid quarterly, starting once we open. | — (word for word in the Pizzaiolo’s description) | **Phí phục vụ & tip:** 2.000.000 – 4.000.000 VNĐ/tháng (từ 5% phí phục vụ của nhà hàng và quỹ tip của bộ phận bếp), chi trả theo quý, bắt đầu khi nhà hàng mở cửa. |
| /jobs/commis/ | **Typical monthly total:** 9,000,000 – 13,000,000 VND once the estimated service charge share is included. | — (word for word in the Server’s description) | **Tổng thu nhập hằng tháng (ước tính):** 9.000.000 – 13.000.000 VNĐ (đã bao gồm phần phí phục vụ dự kiến). |
| /jobs/commis/ | 13-month bonus according to company KPIs. | — (word for word in the Pizzaiolo’s description) | Thưởng tháng 13 dựa theo chỉ số KPI của công ty. |
| /jobs/commis/ | Tết bonus according to company policy. | — | Thưởng Tết theo chính sách công ty. |
| /jobs/commis/ | Annual salary review based on performance. | — (word for word in the Pizzaiolo’s description) | Xét tăng lương hằng năm dựa trên hiệu suất làm việc. |
| /jobs/commis/ | **Probation:** 60 days at 85% of pay. | — | **Thử việc:** 60 ngày, hưởng 85% thu nhập. |
| /jobs/commis/ | heading: Benefits | — (word for word in the Pizzaiolo’s description) | Phúc lợi |
| /jobs/commis/ | Full employer contribution to compulsory Social, Health and Unemployment Insurance (BHXH, BHYT, BHTN) from the start of your labour contract. | — (word for word in the Pizzaiolo’s description) | Công ty đóng đầy đủ phần của người sử dụng lao động cho BHXH, BHYT, BHTN bắt buộc kể từ khi hợp đồng lao động bắt đầu. |
| /jobs/commis/ | 12 days paid annual leave a year, plus 1 additional day per 3 years of service, subject to company policy. | — (word for word in the Pizzaiolo’s description) | 12 ngày phép năm có lương, cộng 1 ngày cho mỗi 3 năm làm việc (theo chính sách công ty). |
| /jobs/commis/ | 11 paid public holidays a year including Tết. Holiday work is paid at statutory premium rates. | — (word for word in the Pizzaiolo’s description) | 11 ngày nghỉ lễ, Tết có hưởng lương trong năm. Làm việc vào ngày lễ được trả lương theo mức quy định của pháp luật. |
| /jobs/commis/ | Overtime paid in accordance with Vietnamese labour law and company policy. | — (word for word in the Pizzaiolo’s description) | Lương làm thêm giờ được chi trả theo quy định của Bộ luật Lao động và chính sách công ty. |
| /jobs/commis/ | A staff meal cooked by our kitchen before dinner service. | — (word for word in the Pizzaiolo’s description) | Bữa ăn nhân viên do bếp chuẩn bị trước giờ phục vụ bữa tối. |
| /jobs/commis/ | Sol T-shirts provided. Our dress code is black; the T-shirt is not required to start. | — (word for word in the Pizzaiolo’s description) | Được cấp áo phông Sol. Quy định trang phục là màu đen; không bắt buộc mặc áo phông Sol ngay khi mới bắt đầu. |
| /jobs/commis/ | Staff dining discount across Sol and ASU House Bakery. | — (word for word in the Pizzaiolo’s description) | Giảm giá nhân viên khi dùng bữa tại Sol và ASU House Bakery. |
| /jobs/commis/ | heading: Schedule | — (word for word in the Pizzaiolo’s description) | Lịch làm việc |
| /jobs/commis/ | Six shifts a week, 48 hours maximum, one rostered day off. We trade in the evening, Tuesday to Sunday, so kitchen shifts start in the afternoon for prep and run until the kitchen is closed down: this is evening, weekend and public-holiday work, including Tết trading, with split shifts if we later open for lunch. Daytime hours for set-up, test services and training until we open. | — (word for word in the Pizzaiolo’s description) | Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch phân công. Nhà hàng hoạt động vào buổi tối, từ thứ Ba đến Chủ nhật, nên ca bếp bắt đầu từ buổi chiều để sơ chế và kéo dài đến khi đóng bếp: công việc bao gồm các ca tối, cuối tuần và ngày lễ (bao gồm cả dịp Tết), và có thể có ca gãy nếu sau này nhà hàng mở thêm bữa trưa. Trước khai trương, giờ làm ban ngày dành cho công tác chuẩn bị, chạy thử và đào tạo. |
| /jobs/commis/ | heading: How to apply | — (word for word in the Pizzaiolo’s description) | Cách thức ứng tuyển |
| /jobs/commis/ | Applications close Sunday 20 December 2026. Start: immediately. The exact date is in your offer letter. Please don’t hand in your notice at your current job until you have it. | — | Hạn chót nhận hồ sơ: Chủ nhật, ngày 20 tháng 12 năm 2026. Bắt đầu: đi làm ngay. Ngày cụ thể ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/commis/ | Send to jobs@sol.pizza with the subject line “Commis — [Your name]”: | — | Vui lòng gửi hồ sơ đến jobs@sol.pizza với tiêu đề “Commis — [Tên của bạn]”, bao gồm: |
| /jobs/commis/ | Your CV. | — (word for word in the Pizzaiolo’s description) | Sơ yếu lý lịch (CV) của bạn. |
| /jobs/commis/ | Your answer, in Vietnamese or English, to this question: Which prep job are you fastest and most accurate at, and how much do you get through in a shift? | — | Câu trả lời của bạn, bằng tiếng Việt hoặc tiếng Anh, cho câu hỏi: Việc sơ chế nào bạn làm nhanh và chuẩn nhất? Một ca bạn làm được khoảng bao nhiêu? |
| /jobs/commis/ | Call or Zalo: 0866 161 600. | — | Gọi hoặc Zalo: 0866 161 600. |
| /jobs/commis/ | heading: Our process | — (word for word in the Pizzaiolo’s description) | Quy trình tuyển dụng |
| /jobs/commis/ | Application review within 5 working days → 30-minute conversation at Sol → paid trial shift in our kitchen → offer. We reply to every applicant. | — | Xét duyệt hồ sơ trong vòng 5 ngày làm việc → Trao đổi 30 phút tại Sol → Buổi làm thử (trial shift) có trả lương tại bếp của chúng tôi → Đưa ra đề nghị tuyển dụng. Chúng tôi phản hồi tất cả các ứng viên. |

### The applicant privacy notice

`/privacy/` and `/vi/privacy/` (`src/privacy/index.html`): the notice now names the hotline and Zalo, which How to apply gives, and no longer the Head Chef. It promises a new date whenever it changes, so the date changes too.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /privacy/ | Last updated 4 December 2026 (was: 24 August 2026) | Cập nhật lần cuối: 24/08/2026 | Cập nhật lần cuối: 04/12/2026 |
| /privacy/ | What we collect, a new row: A call or a Zalo message to our hotline, 0866 161 600 · Your name and phone number, the role you are asking about, and whatever else you choose to tell us. | — | Cuộc gọi hoặc tin nhắn Zalo tới hotline 0866 161 600 · Họ tên, số điện thoại, vị trí bạn quan tâm và những gì bạn muốn chia sẻ thêm. |
| /privacy/ | Who sees it: Inside Sol: the General Director and, where relevant to the role, the manager of the venue you applied to. Nobody else. (was: … the Head Chef or the manager of the venue you applied to …) | Trong nội bộ Sol: Giám đốc điều hành và, tùy vị trí, Bếp trưởng hoặc quản lý của cơ sở bạn ứng tuyển. Không ai khác. | Trong nội bộ Sol: Giám đốc điều hành và, tùy vị trí, quản lý của cơ sở bạn ứng tuyển. Không ai khác. |

### Off the site this round

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | the Host’s card: its title, its line (The first person our guests meet: the door, the phone, the bookings, takeaway orders and every message.) and its pay | Lễ tân nhà hàng (Host) · Người đầu tiên khách gặp ở Sol: đón khách, nghe điện thoại, nhận đặt bàn, đơn mang về và trả lời mọi tin nhắn. · Lương cơ bản 9.000.000 – 10.000.000 VNĐ gross/tháng | — (the title stays, under “Hiện chưa tuyển”) |
| /jobs/ | the Bartender’s card: its title, its line (Own the bar from setup to close: every drink to spec, the bar clean and stocked, every guest at the bar looked after.) and its pay | Nhân viên pha chế (Bartender) · Phụ trách quầy bar từ lúc chuẩn bị đến khi đóng cửa: từng ly đúng công thức, quầy sạch và đủ hàng, khách ở quầy được chăm sóc chu đáo. · Lương cơ bản 9.000.000 – 13.000.000 VNĐ gross/tháng | — (the title stays, under “Hiện chưa tuyển”) |
| /jobs/host/, /jobs/bartender/ | the two role pages, whole. Their addresses now open `/jobs/`, and `/vi/jobs/` in Vietnamese | every Vietnamese line on `/vi/jobs/host/` and `/vi/jobs/bartender/`, as listed under the earlier rounds | — |
| /jobs/ | under “Recently filled”: Sous Chef · September 2026 | Bếp phó · Tháng 9 năm 2026 | — (the role is open again) |
| /jobs/sous-chef | September’s page, in English under a Vietnamese header, with its two Vietnamese lines: This role has been filled. Thank you to everyone who applied. · This job description is in English only. Its address now leads to the new page | Vị trí này đã tuyển xong. Cảm ơn tất cả các bạn đã ứng tuyển. · Bản mô tả công việc này chỉ có bằng tiếng Anh. | — (both lines stay on the Restaurant Accountant’s page) |

The Host’s and the Bartender’s descriptions stay in `build/jobs/`, unchanged, for a later round. The Pizzaiolo’s and the Line Cook’s are gone: the Pizza Chef and the Commis replace them, and their old addresses now lead to the new pages.

Questions for Linh:

1. **“Chủ nhà hàng”** for “the owner”, whom the Sous Chef reports to and speaks English with every day: on the card, in the facts (“Báo cáo cho · Chủ nhà hàng”) and in the description. Is that the word you want?
2. **“Head Pizza Chef”** stays in English in the Sous Chef’s requirements (“Sous Chef, Junior Sous Chef hoặc Head Pizza Chef”), so that no open role says “Bếp trưởng”. Does it read right?
3. **The Sous Chef’s share card** reads “Tuyển Sous Chef, English-speaking — Sol, Tây Hồ”: every Vietnamese share card puts the English title after “Tuyển”. Would “Tuyển Sous Chef (giao tiếp tiếng Anh)” be better? It needs a small change to the build.
4. **Words left in English** in the three new descriptions: line, pass, mise en place, set up, trial shift, COGS, SOP, FIFO, hydration, deck oven, sourdough, ancient grains, and the titles Pizza Chef, Commis and Steward. Are they how a Hanoi kitchen says it?
5. **“hotline”** is left in English in the privacy notice’s new row (“Cuộc gọi hoặc tin nhắn Zalo tới hotline 0866 161 600”). Is that how you’d say it?

## Hiring round 3: four roles reopen, 20 Nov 2026

Host, Server, Bartender and Kitchen Porter reopen. Applications close on Saturday 28 November, and the start is printed as “Đầu tháng 12/2026”, with the exact date in the offer letter, as before. In those four roles only the dates change: their pay, their cards’ lines, their Apply emails and the rest of each description are word for word what they were. The Restaurant Supervisor is hired, and the Pizzaiolo and the Line Cook sit this round out, so those three leave the site: their cards on `/jobs/`, their pages, and the sentence that gave the Supervisor’s own address, careers@sol.pizza. Their descriptions stay in `build/jobs/`, unchanged, for a later round. Back on the site with their words unchanged, as they are whenever a round is open: “Cùng chúng tôi dựng nên Sol” and its lines on `/about/`, “Chúng tôi sắp khai trương…” on `/jobs/`, and on the role pages the Apply buttons and “Không có ứng dụng email?…” under them. Where a line changed, the old English is in brackets.

### The round

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | each card’s dates: Applications close Sat 28 Nov · Start early December 2026 (was: Applications close Sat 14 Nov · Start late November 2026) | Hạn nộp: thứ Bảy 14/11 · Bắt đầu: cuối tháng 11/2026 | Hạn nộp: thứ Bảy 28/11 · Bắt đầu: đầu tháng 12/2026 |
| /jobs/ | meta description: We’re hiring our opening team for the floor and the kitchen. Every application gets a reply. (was: We’re hiring a Restaurant Supervisor and our opening team …) | Chúng tôi đang tuyển Giám sát Nhà hàng và đội ngũ khai trương cho khu phục vụ và bếp. Mọi hồ sơ đều được phản hồi. | Chúng tôi đang tuyển đội ngũ khai trương cho khu phục vụ và bếp. Mọi hồ sơ đều được phản hồi. |
| /jobs/ | meta description, once the round has closed: Work with Sol in Tây Hồ, Hanoi. Applications for our opening team closed on Saturday 28 November 2026. (was: … Saturday 14 November 2026.) | Làm việc cùng Sol tại Tây Hồ, Hà Nội. Đợt tuyển đội ngũ khai trương đã đóng vào thứ Bảy 14/11/2026. | Làm việc cùng Sol tại Tây Hồ, Hà Nội. Đợt tuyển đội ngũ khai trương đã đóng vào thứ Bảy 28/11/2026. |
| /jobs/, role pages | the closed note: Applications for this round closed on Saturday 28 November. Thank you to everyone who applied. (was: … Saturday 14 November. …) | Đợt tuyển dụng này đã đóng vào thứ Bảy 14/11/2026. Cảm ơn tất cả các bạn đã ứng tuyển. | Đợt tuyển dụng này đã đóng vào thứ Bảy 28/11/2026. Cảm ơn tất cả các bạn đã ứng tuyển. |
| role pages | meta description, the end: Applications close 28 November 2026. (was: … 14 November 2026.) | Hạn nộp 14/11/2026. | Hạn nộp 28/11/2026. |
| role pages | share card, the end (Vietnamese only) | Hạn nộp 14/11/2026. | Hạn nộp 28/11/2026. |
| the four descriptions | fact: Applications close · Saturday 28 November 2026 (was: Saturday 14 November 2026) | Hạn nộp hồ sơ · Thứ Bảy 14/11/2026 | Hạn nộp hồ sơ · Thứ Bảy 28/11/2026 |
| the four descriptions | fact: Start · Early December 2026 — the exact date is in your offer letter (was: Late November 2026 — …) | Ngày bắt đầu · Cuối tháng 11/2026 — ngày chính xác được ghi trong thư mời nhận việc | Ngày bắt đầu · Đầu tháng 12/2026 — ngày chính xác được ghi trong thư mời nhận việc |
| the four descriptions | Essential: Able to start in early December 2026. (was: Able to start in late November 2026.) | Có thể bắt đầu đi làm từ cuối tháng 11/2026. | Có thể bắt đầu đi làm từ đầu tháng 12/2026. |
| the four descriptions | How to apply, the first two sentences: Applications close Saturday 28 November 2026. We expect you to start in early December 2026. (was: Applications close Saturday 14 November 2026. We expect you to start in late November 2026.) The rest of the paragraph is unchanged. | Hạn chót nhận hồ sơ: thứ Bảy, ngày 14 tháng 11 năm 2026. Dự kiến bạn sẽ bắt đầu đi làm từ cuối tháng 11/2026. | Hạn chót nhận hồ sơ: thứ Bảy, ngày 28 tháng 11 năm 2026. Dự kiến bạn sẽ bắt đầu đi làm từ đầu tháng 12/2026. |

### Off the site this round

Nothing replaces these lines: “—” under New VI means the line is no longer shown. The words themselves are kept, in `build/jobs-data.json` and `build/jobs/`, and come back unchanged if the role is listed again.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | How to apply, the sentence taken out, after the jobs@sol.pizza sentence: For the Restaurant Supervisor, email careers@sol.pizza instead. The sentences before and after it are unchanged. | Riêng vị trí Giám sát Nhà hàng, vui lòng gửi tới careers@sol.pizza. | — |
| /jobs/ | the group of cards above Front of house: Leading the floor (no role in it is listed, so the heading isn’t shown) | Quản lý khu phục vụ | — |
| /jobs/ | the Restaurant Supervisor’s card: its title, its line (Take full ownership of our dining room and bar: the floor, the team, the budget and the guest experience on every shift.) and its base salary | Giám sát Nhà hàng (Restaurant Supervisor) · Chịu trách nhiệm toàn diện phòng ăn và quầy bar: khu phục vụ, đội ngũ, ngân sách và trải nghiệm của khách trong mọi ca. · Lương cơ bản 16.000.000 – 20.000.000 VNĐ gross/tháng | — |
| /jobs/ | the Pizzaiolo’s card: its title, Openings: 2, its line (Run the Pavesi oven and the pizza station: every dough ball stretched by hand, every pizza baked to spec.) and its base salary | Đầu bếp Pizza (Pizzaiolo) · Số lượng: 2 · Phụ trách lò Pavesi và trạm pizza: từng viên bột kéo bằng tay, từng chiếc pizza nướng đúng tiêu chuẩn. · Lương cơ bản 11.000.000 – 14.000.000 VNĐ gross/tháng | — |
| /jobs/ | the Line Cook’s card: its title, Openings: 2, its line (Run a station on our line: the prep, the mise en place and every plate, cooked to the recipe card.) and its base salary | Đầu bếp (Line Cook) · Số lượng: 2 · Phụ trách một trạm trên line: sơ chế, mise en place và từng đĩa, nấu đúng thẻ công thức. · Lương cơ bản 8.000.000 – 10.000.000 VNĐ gross/tháng | — |
| /jobs/restaurant-supervisor/, /jobs/pizzaiolo/, /jobs/line-cook/ | the three role pages, whole: title, facts, description, Apply buttons, meta description and share card. Their addresses now open `/jobs/`, and `/vi/jobs/` in Vietnamese | every Vietnamese line on `/vi/jobs/restaurant-supervisor/`, `/vi/jobs/pizzaiolo/` and `/vi/jobs/line-cook/`, as listed below under “Hiring round 2: jobs reopened, 8 Nov 2026” and “Jobs: the opening team, 24 Sep 2026” | — |

Not changed: “Vừa tuyển xong” still lists the Restaurant Accountant and the Sous Chef only. The Restaurant Supervisor is not added to it.

## The back office: Google Chat, 12 Nov 2026

The team moves from Slack to Google Chat on Friday 13 November, so purchase requests now go to Google Chat, to the space “Sol · Supply”. Every back-office line that said Slack says Google Chat, and #supply is Supply: “kênh #supply” became “không gian Supply”. Nothing else in these lines changed, and the 📝 message’s own lines are exactly as they were. The two back-office sections below (31 Oct, 29 Oct) keep the lines that stay as they were; the ones that changed are here, with what they said before. The old English is in brackets.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /backoffice/ | Purchase request · Ask for the items you need. Management approves it in Google Chat and chooses the supplier and brand. (was: … approves it in Slack and chooses …) | Ghi những mặt hàng cần mua. Quản lý duyệt trên Slack rồi chọn nhà cung cấp và thương hiệu. | Ghi những mặt hàng cần mua. Quản lý duyệt trên Google Chat rồi chọn nhà cung cấp và thương hiệu. |
| /backoffice/ | Recent requests · The last 30, and whether each one reached Google Chat. (was: … reached Slack.) | 30 yêu cầu gần nhất, và yêu cầu nào đã lên Slack. | 30 yêu cầu gần nhất, và yêu cầu nào đã lên Google Chat. |
| /backoffice/purchase/ | lead: Ask for supplies. Management approves it in Google Chat, in Supply, then chooses the supplier and brand. (was: … in Slack, in #supply, then …) | Đề nghị mua hàng. Quản lý duyệt trên Slack, trong kênh #supply, rồi chọn nhà cung cấp và thương hiệu. | Đề nghị mua hàng. Quản lý duyệt trên Google Chat, trong không gian Supply, rồi chọn nhà cung cấp và thương hiệu. |
| /backoffice/purchase/ | meta description: Ask for supplies: the request goes to Google Chat, where management approves it and chooses the supplier and brand. (was: … goes to Slack, where …) | Đề nghị mua hàng: yêu cầu được gửi lên Slack để quản lý duyệt rồi chọn nhà cung cấp và thương hiệu. | Đề nghị mua hàng: yêu cầu được gửi lên Google Chat để quản lý duyệt rồi chọn nhà cung cấp và thương hiệu. |
| /backoffice/purchase/ | Dry run: requests are kept here but not posted to Google Chat. (was: … not posted to Slack.) | Chạy thử: yêu cầu được lưu ở đây nhưng không đăng lên Slack. | Chạy thử: yêu cầu được lưu ở đây nhưng không đăng lên Google Chat. |
| /backoffice/purchase/ | above Preview: Management approves it in Google Chat, then orders it from the supplier and brand they choose. (was: … approves it in Slack, then …) | Quản lý duyệt trên Slack, rồi đặt hàng với nhà cung cấp và thương hiệu do quản lý chọn. | Quản lý duyệt trên Google Chat, rồi đặt hàng với nhà cung cấp và thương hiệu do quản lý chọn. |
| /backoffice/purchase/ | The message for Supply · Send to Supply (was: The message for #supply · Send to #supply) | Tin nhắn gửi lên #supply · Gửi lên #supply | Tin nhắn gửi lên Supply · Gửi lên Supply |
| /backoffice/purchase/ | under the message: As Google Chat will show it. Change anything above and preview it again. (was: As Slack will show it. …) | Tin nhắn sẽ hiện trên Slack như thế này. Nếu sửa gì ở trên, hãy xem trước lại. | Tin nhắn sẽ hiện trên Google Chat như thế này. Nếu sửa gì ở trên, hãy xem trước lại. |
| /backoffice/purchase/ | Google Chat didn’t take it (what Google Chat said). Nothing you typed is lost: send it again. It won’t be posted twice. (was: Slack didn’t take it (what Slack said). …) | Slack chưa nhận yêu cầu (lỗi Slack báo). Những gì bạn nhập vẫn còn: hãy gửi lại. Yêu cầu sẽ không bị đăng hai lần. | Google Chat chưa nhận yêu cầu (lỗi Google Chat báo). Những gì bạn nhập vẫn còn: hãy gửi lại. Yêu cầu sẽ không bị đăng hai lần. |
| /backoffice/purchase/ | sent: Sent to Supply (was: Sent to #supply) | Đã gửi lên #supply | Đã gửi lên Supply |
| /backoffice/purchase/ | sent: Management will approve it in Google Chat and choose the supplier and brand. (was: … approve it in Slack and …) | Quản lý sẽ duyệt trên Slack rồi chọn nhà cung cấp và thương hiệu. | Quản lý sẽ duyệt trên Google Chat rồi chọn nhà cung cấp và thương hiệu. |
| /backoffice/purchase/ | a dry run: Dry run: not posted to Google Chat (was: … not posted to Slack) | Chạy thử: chưa đăng lên Slack | Chạy thử: chưa đăng lên Google Chat |
| /backoffice/purchases/ | lead: The last 30 purchase requests, newest first. Approving and ordering happen in Google Chat, so to know where a request is, ask management. (was: … happen in Slack, so …) | 30 yêu cầu mua hàng gần nhất, mới nhất ở trên. Việc duyệt và đặt hàng diễn ra trên Slack, nên muốn biết yêu cầu đã được xử lý đến đâu, hãy hỏi quản lý. | 30 yêu cầu mua hàng gần nhất, mới nhất ở trên. Việc duyệt và đặt hàng diễn ra trên Google Chat, nên muốn biết yêu cầu đã được xử lý đến đâu, hãy hỏi quản lý. |
| /backoffice/purchases/ | meta description: The last 30 purchase requests sent to Google Chat. (was: … sent to Slack.) | 30 yêu cầu mua hàng gần nhất đã gửi lên Slack. | 30 yêu cầu mua hàng gần nhất đã gửi lên Google Chat. |
| /backoffice/purchases/ | each request: Sent to Google Chat (was: Sent to Slack) | Đã gửi lên Slack | Đã gửi lên Google Chat |
| /backoffice/purchases/ | each request that wasn’t sent: Google Chat didn’t take it (what Google Chat said). (was: Slack didn’t take it (what Slack said).) | Slack chưa nhận yêu cầu (lỗi Slack báo). | Google Chat chưa nhận yêu cầu (lỗi Google Chat báo). |

What Google Chat said, inside the brackets, is in English on both pages, as Slack’s was: “Google Chat answered 404: NOT_FOUND”, say. Something new in the message itself, though no Vietnamese line: Google Chat has no way to show a typed < or > as plain text, so in a name, an item, a unit or a note they go as ‹ and ›, and a web address is opened up with a space (“https: //…”, “example. com”), so that nothing staff type can call someone or make a link. A few ordinary words change with it (“TP.HCM” goes as “TP. HCM”, “S.Pellegrino” as “S. Pellegrino”); a dot before one letter or a number stays (“D.O.P.”, “2.5 kg”, “1.250.000đ”).

Question for Linh (the four under 31 Oct and 29 Oct are still open):

5. **“không gian Supply”**: “không gian” is Google Chat’s own Vietnamese word for a space. Is that what the team will call it, or would “nhóm Supply”, or just “Supply”, read better? It’s in one line, the purchase request’s lead.

## Hiring round 2: jobs reopened, 8 Nov 2026

The jobs pages reopen: applications close on Saturday 14 November, and no start date is printed any more, only “Cuối tháng 11/2026”, with the exact date in the offer letter. The Restaurant Supervisor moves from “Vừa tuyển xong” to an open role, in Vietnamese for the first time, with its own address, careers@sol.pizza. Back on the site with their words unchanged, as they are whenever a round is open: “Cùng chúng tôi dựng nên Sol” and its lines on `/about/`, and “Chúng tôi sắp khai trương…” on `/jobs/`. Where a line changed, the old English is in brackets.

### The Restaurant Supervisor’s pay, 7 Nov 2026

The base salary moves from 16–20 to 11–14 million VND a month, to match the ads starting on 10 November, and the typical total moves with it. Only the figures change, not the words. These lines replace the same lines in the tables below, which still show the figures first written.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | the Supervisor’s card: Base salary 11,000,000–14,000,000 VND gross a month (was: 16,000,000–20,000,000) | Lương cơ bản 16.000.000 – 20.000.000 VNĐ gross/tháng | Lương cơ bản 11.000.000 – 14.000.000 VNĐ gross/tháng |
| /jobs/restaurant-supervisor/ | meta description: Restaurant Supervisor at Sol, Tây Hồ, Hanoi. Base salary 11,000,000–14,000,000 VND a month, plus service charge and tips, est. 2,000,000–4,000,000 VND a month. Applications close 14 November 2026. (was: Base salary 16,000,000–20,000,000 …) | Tuyển Giám sát Nhà hàng (Restaurant Supervisor) tại Sol, Tây Hồ, Hà Nội. Lương cơ bản 16–20 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 14/11/2026. | Tuyển Giám sát Nhà hàng (Restaurant Supervisor) tại Sol, Tây Hồ, Hà Nội. Lương cơ bản 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 14/11/2026. |
| /jobs/restaurant-supervisor/ | share card (Vietnamese only) | Tuyển Restaurant Supervisor — Sol, Tây Hồ · Lương cơ bản 16–20 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 14/11/2026. | Tuyển Restaurant Supervisor — Sol, Tây Hồ · Lương cơ bản 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 14/11/2026. |
| /jobs/restaurant-supervisor/ | the fact the build adds: Typical monthly total · 13,000,000 – 18,000,000 VND (was: 18,000,000 – 24,000,000 VND) | Tổng thu nhập hằng tháng (ước tính) · 18.000.000 – 24.000.000 VNĐ | Tổng thu nhập hằng tháng (ước tính) · 13.000.000 – 18.000.000 VNĐ |
| /jobs/restaurant-supervisor/ | fact: Base salary · 11,000,000 – 14,000,000 VND gross per month, set on experience (was: 16,000,000 – 20,000,000 …) | Lương cơ bản · 16.000.000 – 20.000.000 VNĐ gross/tháng, tùy kinh nghiệm | Lương cơ bản · 11.000.000 – 14.000.000 VNĐ gross/tháng, tùy kinh nghiệm |
| /jobs/restaurant-supervisor/ | **Base salary:** 11,000,000 – 14,000,000 VND gross per month, set on experience. (was: 16,000,000 – 20,000,000 …) | **Lương cơ bản:** 16.000.000 – 20.000.000 VNĐ gross/tháng, tùy kinh nghiệm. | **Lương cơ bản:** 11.000.000 – 14.000.000 VNĐ gross/tháng, tùy kinh nghiệm. |
| /jobs/restaurant-supervisor/ | **Typical monthly total:** 13,000,000 – 18,000,000 VND once the estimated service charge share is included, before the quarterly bonus. (was: 18,000,000 – 24,000,000 …) | **Tổng thu nhập hằng tháng (ước tính):** 18.000.000 – 24.000.000 VNĐ (đã bao gồm phần phí phục vụ dự kiến, chưa gồm thưởng quý). | **Tổng thu nhập hằng tháng (ước tính):** 13.000.000 – 18.000.000 VNĐ (đã bao gồm phần phí phục vụ dự kiến, chưa gồm thưởng quý). |

### The round

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | each card’s dates: Applications close Sat 14 Nov · Start late November 2026 (was: Applications close Sun 4 Oct · Start Mon 12 Oct) | Hạn nộp: Chủ nhật 04/10 · Bắt đầu: thứ Hai 12/10 | Hạn nộp: thứ Bảy 14/11 · Bắt đầu: cuối tháng 11/2026 |
| /jobs/ | meta description: We’re hiring a Restaurant Supervisor and our opening team for the floor and the kitchen. Every application gets a reply. (was: We’re hiring a Host and our opening team …) | Chúng tôi đang tuyển Lễ tân (Host) và đội ngũ khai trương cho khu phục vụ và bếp. Mọi hồ sơ đều được phản hồi. | Chúng tôi đang tuyển Giám sát Nhà hàng và đội ngũ khai trương cho khu phục vụ và bếp. Mọi hồ sơ đều được phản hồi. |
| /jobs/ | meta description, once the round has closed: Work with Sol in Tây Hồ, Hanoi. Applications for our opening team closed on Saturday 14 November 2026. | Làm việc cùng Sol tại Tây Hồ, Hà Nội. Đợt tuyển đội ngũ khai trương đã đóng vào Chủ nhật 04/10/2026. | Làm việc cùng Sol tại Tây Hồ, Hà Nội. Đợt tuyển đội ngũ khai trương đã đóng vào thứ Bảy 14/11/2026. |
| /jobs/ | How to apply, after the jobs@sol.pizza sentence: For the Restaurant Supervisor, email careers@sol.pizza instead. | — | Riêng vị trí Giám sát Nhà hàng, vui lòng gửi tới careers@sol.pizza. |
| /jobs/ | a new group of cards, above Front of house: Leading the floor | — | Quản lý khu phục vụ |
| /jobs/ | the Supervisor’s card: Take full ownership of our dining room and bar: the floor, the team, the budget and the guest experience on every shift. | — | Chịu trách nhiệm toàn diện phòng ăn và quầy bar: khu phục vụ, đội ngũ, ngân sách và trải nghiệm của khách trong mọi ca. |
| /jobs/ | the Supervisor’s card, the Vietnamese title under the English one (English view only): Restaurant Supervisor | Giám sát nhà hàng (the Recently filled list) | Giám sát Nhà hàng |
| /jobs/ | the Supervisor’s card: Base salary 16,000,000–20,000,000 VND gross a month | — | Lương cơ bản 16.000.000 – 20.000.000 VNĐ gross/tháng |
| /jobs/ | the Supervisor’s card links, for screen readers only: Read the role: Restaurant Supervisor · Apply: Restaurant Supervisor | — | Xem mô tả công việc: Giám sát Nhà hàng (Restaurant Supervisor) · Ứng tuyển: Giám sát Nhà hàng (Restaurant Supervisor) |
| /jobs/, role pages | the closed note: Applications for this round closed on Saturday 14 November. Thank you to everyone who applied. | Đợt tuyển dụng này đã đóng vào Chủ nhật 04/10/2026. Cảm ơn tất cả các bạn đã ứng tuyển. | Đợt tuyển dụng này đã đóng vào thứ Bảy 14/11/2026. Cảm ơn tất cả các bạn đã ứng tuyển. |
| role pages | under the Apply buttons, at the top and the end: No email app? Send your CV to jobs@sol.pizza with the subject “Pizzaiolo — [Your name]”. (the role’s own address, and its name in English, as in the Apply email’s subject) | — | Không có ứng dụng email? Gửi CV tới jobs@sol.pizza với tiêu đề “Pizzaiolo — [Tên của bạn]”. |
| role pages | the button on that line, before and after a click: Copy address · Copied | — | Sao chép địa chỉ · Đã sao chép |
| role pages | meta description, the end: Applications close 14 November 2026. (was: … Sunday 4 October 2026.) | Hạn nộp 04/10/2026. | Hạn nộp 14/11/2026. |
| role pages | share card, the end (Vietnamese only) | Hạn nộp 04/10/2026. | Hạn nộp 14/11/2026. |
| the six descriptions | fact: Applications close · Saturday 14 November 2026 (was: Sunday 4 October 2026) | Hạn nộp hồ sơ · Chủ nhật 04/10/2026 | Hạn nộp hồ sơ · Thứ Bảy 14/11/2026 |
| the six descriptions | fact: Start · Late November 2026 — the exact date is in your offer letter (was: Monday 12 October 2026, or by Monday 19 October at the latest) | Ngày bắt đầu · Thứ Hai 12/10/2026, muộn nhất thứ Hai 19/10/2026 | Ngày bắt đầu · Cuối tháng 11/2026 — ngày chính xác được ghi trong thư mời nhận việc |
| the six descriptions | Essential: Able to start in late November 2026. (was: Able to start by Monday 19 October 2026.) | Có thể bắt đầu muộn nhất từ thứ Hai, ngày 19 tháng 10 năm 2026. | Có thể bắt đầu đi làm từ cuối tháng 11/2026. |
| the six descriptions | How to apply, first paragraph: Applications close Saturday 14 November 2026. We expect you to start in late November 2026. The restaurant is finishing its fit-out, so the exact date will be in your offer letter. Please don’t hand in your notice at your current job until you have it. (was: Applications close Sunday 4 October 2026. Start Monday 12 October 2026, or as soon as your notice allows and by Monday 19 October at the latest.) | Hạn chót nhận hồ sơ: Chủ nhật, ngày 4 tháng 10 năm 2026. Ngày bắt đầu làm việc: thứ Hai, ngày 12 tháng 10 năm 2026 (hoặc sớm nhất có thể tùy thời hạn báo nghỉ việc tại nơi làm việc hiện tại, nhưng muộn nhất là thứ Hai, ngày 19 tháng 10). | Hạn chót nhận hồ sơ: thứ Bảy, ngày 14 tháng 11 năm 2026. Dự kiến bạn sẽ bắt đầu đi làm từ cuối tháng 11/2026. Nhà hàng đang hoàn thiện những hạng mục cuối, nên ngày bắt đầu chính xác sẽ được ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/pizzaiolo/ | The role in short: … under the Head Chef and the Sous Chef, who owns the dough programme. (was: … and, from 22 October, the Sous Chef, …) | … dưới sự điều hành của Bếp trưởng và, từ ngày 22/10, Bếp phó — người phụ trách chương trình bột. | … dưới sự điều hành của Bếp trưởng và Bếp phó — người phụ trách chương trình bột. |
| /jobs/line-cook/ | The role in short: … under the Head Chef and the Sous Chef. (was: … and, from 22 October, the Sous Chef.) | … dưới sự điều hành của Bếp trưởng và, từ ngày 22/10, Bếp phó. | … dưới sự điều hành của Bếp trưởng và Bếp phó. |

### The Restaurant Supervisor’s page

Its page lines, then the description line by line (`build/jobs/restaurant-supervisor.md`). The job description is new in Vietnamese: until now the page was in English, with a line saying so.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/restaurant-supervisor/ | page title: Restaurant Supervisor — Sol, Tây Hồ | Giám sát nhà hàng — Sol, Tây Hồ | Giám sát Nhà hàng (Restaurant Supervisor) — Sol, Tây Hồ |
| /jobs/restaurant-supervisor/ | meta description: Restaurant Supervisor at Sol, Tây Hồ, Hanoi. Base salary 16,000,000–20,000,000 VND a month, plus service charge and tips, est. 2,000,000–4,000,000 VND a month. Applications close 14 November 2026. (was: The Restaurant Supervisor role at Sol, Tây Hồ, Hanoi. This role has been filled.) | Mô tả công việc giám sát nhà hàng tại Sol, Tây Hồ, Hà Nội. Vị trí này đã tuyển xong. | Tuyển Giám sát Nhà hàng (Restaurant Supervisor) tại Sol, Tây Hồ, Hà Nội. Lương cơ bản 16–20 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 14/11/2026. |
| /jobs/restaurant-supervisor/ | share card (Vietnamese only) | — | Tuyển Restaurant Supervisor — Sol, Tây Hồ · Lương cơ bản 16–20 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 14/11/2026. |
| /jobs/restaurant-supervisor/ | the fact the build adds: Typical monthly total · 18,000,000 – 24,000,000 VND | — | Tổng thu nhập hằng tháng (ước tính) · 18.000.000 – 24.000.000 VNĐ |
| /jobs/restaurant-supervisor/ | the Apply email’s question: A short note (100 words is plenty) on the best service you have ever led or received, and why. | — | Một đoạn ngắn (khoảng 100 từ) về ca phục vụ tốt nhất bạn từng dẫn dắt hoặc từng trải nghiệm, và vì sao. |
| /jobs/restaurant-supervisor/ | title: Restaurant Supervisor | — | Giám sát Nhà hàng (Restaurant Supervisor) |
| /jobs/restaurant-supervisor/ | Front of House · Full-time · Tây Hồ, Hanoi | — | Bộ phận phục vụ · Toàn thời gian · Tây Hồ, Hà Nội |
| /jobs/restaurant-supervisor/ | fact: Reports to · General Director | — | Báo cáo cho · Giám đốc điều hành |
| /jobs/restaurant-supervisor/ | fact: Base salary · 16,000,000 – 20,000,000 VND gross per month, set on experience | — | Lương cơ bản · 16.000.000 – 20.000.000 VNĐ gross/tháng, tùy kinh nghiệm |
| /jobs/restaurant-supervisor/ | fact: Hours · Six shifts a week, 48 hours maximum, one rostered day off | — | Giờ làm · Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch |
| /jobs/restaurant-supervisor/ | fact: Applications close · Saturday 14 November 2026 | — | Hạn nộp hồ sơ · Thứ Bảy 14/11/2026 |
| /jobs/restaurant-supervisor/ | fact: Start · Late November 2026 — the exact date is in your offer letter | — | Ngày bắt đầu · Cuối tháng 11/2026 — ngày chính xác được ghi trong thư mời nhận việc |
| /jobs/restaurant-supervisor/ | **Take full ownership of our dining room and bar — the floor, the team, the departmental budget and the guest experience on every shift.** | — | **Chịu trách nhiệm toàn diện phòng ăn và quầy bar — khu phục vụ, đội ngũ, ngân sách của bộ phận và trải nghiệm của khách trong mọi ca.** |
| /jobs/restaurant-supervisor/ | heading: The role in short | — | Tóm tắt vị trí |
| /jobs/restaurant-supervisor/ | You report directly to the General Director and work in close partnership with the Head Chef. You lead the floor every service and carry real commercial responsibility for it. Joining now means building the service standard for our new space from the ground up. | — | Bạn báo cáo trực tiếp cho Giám đốc điều hành và phối hợp chặt chẽ với Bếp trưởng. Bạn dẫn dắt khu phục vụ trong mọi ca và thực sự chịu trách nhiệm về kết quả kinh doanh của khu vực này. Gia nhập vào thời điểm này nghĩa là bạn xây dựng tiêu chuẩn phục vụ cho không gian mới của chúng tôi ngay từ đầu. |
| /jobs/restaurant-supervisor/ | **Lead every service.** Table pacing, reservation flow and guest experience, with a strong floor presence at peak. | — | **Dẫn dắt mọi ca phục vụ.** Nhịp độ phục vụ tại bàn, luồng khách đặt bàn và trải nghiệm của khách, luôn có mặt trên sàn phục vụ vào giờ cao điểm. |
| /jobs/restaurant-supervisor/ | **Run the room.** Senior manager on duty, open and close, banking, and private events. | — | **Điều hành nhà hàng.** Là quản lý cấp cao nhất trong ca, mở và đóng cửa, nộp tiền ngân hàng và phụ trách các tiệc riêng. |
| /jobs/restaurant-supervisor/ | **Own the numbers.** Rosters and labour cost against the monthly target, daily POS closeouts, and front-of-house stock. | — | **Chịu trách nhiệm về các con số.** Lịch làm việc và chi phí nhân sự theo mục tiêu hằng tháng, chốt POS hằng ngày và hàng hóa của bộ phận phục vụ. |
| /jobs/restaurant-supervisor/ | **Build the team.** Hire, onboard, write the SOPs, coach, and run quarterly reviews. | — | **Xây dựng đội ngũ.** Tuyển dụng, hướng dẫn nhân viên mới, viết SOP, kèm cặp và đánh giá định kỳ hằng quý. |
| /jobs/restaurant-supervisor/ | **After 12 months we sponsor WSET Level 3 or the Certified Sommelier exam**, in exchange for a 2-year commitment. | — | **Sau 12 tháng, chúng tôi tài trợ khóa WSET Level 3 hoặc kỳ thi Certified Sommelier**, kèm cam kết làm việc 2 năm. |
| /jobs/restaurant-supervisor/ | heading: Responsibilities | — | Trách nhiệm cụ thể |
| /jobs/restaurant-supervisor/ | heading: Floor operations & shift leadership | — | Vận hành khu phục vụ và dẫn dắt ca |
| /jobs/restaurant-supervisor/ | Lead daily service, managing table pacing, reservation flow and guest experience end to end. | — | Dẫn dắt ca phục vụ hằng ngày, quản lý nhịp độ phục vụ tại bàn, luồng khách đặt bàn và trải nghiệm của khách từ đầu đến cuối. |
| /jobs/restaurant-supervisor/ | Run pre-shift briefings covering menu changes, specials, beverage pairings and shift targets. | — | Tổ chức họp đầu ca về các thay đổi trong thực đơn, món đặc biệt, gợi ý kết hợp đồ uống và mục tiêu của ca. |
| /jobs/restaurant-supervisor/ | Manage seating, section assignments and guest flow using our POS and ResDiary. | — | Quản lý việc sắp xếp chỗ ngồi, phân công khu vực và luồng khách bằng hệ thống POS và ResDiary của nhà hàng. |
| /jobs/restaurant-supervisor/ | Maintain a strong floor presence at peak, hosting, touching tables and supporting the bar. | — | Luôn có mặt trên sàn phục vụ vào giờ cao điểm: đón tiếp khách, ghé thăm các bàn và hỗ trợ quầy bar. |
| /jobs/restaurant-supervisor/ | heading: Venue & duty management | — | Quản lý nhà hàng và trực ca |
| /jobs/restaurant-supervisor/ | Act as the senior manager on duty in the General Director’s absence. | — | Là quản lý cấp cao nhất trong ca khi Giám đốc điều hành vắng mặt. |
| /jobs/restaurant-supervisor/ | Open and close the venue: keys, alarms, cash office, float preparation and end-of-night banking. | — | Mở và đóng cửa nhà hàng: chìa khóa, báo động, phòng giữ tiền, chuẩn bị tiền lẻ đầu ca và nộp tiền cuối ngày. |
| /jobs/restaurant-supervisor/ | Handle incidents and emergencies — guest injury, staff conflict, security, fire and first aid — and report every one. | — | Xử lý sự cố và tình huống khẩn cấp — khách bị thương, mâu thuẫn giữa nhân viên, an ninh, hỏa hoạn và sơ cứu — và báo cáo mọi trường hợp. |
| /jobs/restaurant-supervisor/ | Coordinate reservations, private events and large bookings end to end. | — | Điều phối đặt bàn, tiệc riêng và các đặt bàn nhóm đông từ đầu đến cuối. |
| /jobs/restaurant-supervisor/ | heading: Rostering, cost control & reporting | — | Xếp lịch, kiểm soát chi phí và báo cáo |
| /jobs/restaurant-supervisor/ | Build and manage weekly rosters against sales forecasts, holding FOH labour cost against the monthly target. | — | Lập và quản lý lịch làm việc hằng tuần theo dự báo doanh thu, giữ chi phí nhân sự của bộ phận phục vụ theo mục tiêu hằng tháng. |
| /jobs/restaurant-supervisor/ | Perform POS closeouts, till reconciliation, and discount, void and comp audits; submit end-of-day revenue reports. | — | Thực hiện chốt POS, đối soát két tiền, kiểm tra các khoản giảm giá, hủy món và miễn phí; nộp báo cáo doanh thu cuối ngày. |
| /jobs/restaurant-supervisor/ | Manage front-of-house stock only — beverages, glassware, smallwares and operating supplies — and track breakage and waste. Kitchen ingredients are ordered by the kitchen. | — | Chỉ quản lý hàng hóa của bộ phận phục vụ — đồ uống, ly tách, dụng cụ nhỏ và vật tư vận hành — và theo dõi đổ vỡ, hao hụt. Nguyên liệu bếp do bộ phận bếp đặt. |
| /jobs/restaurant-supervisor/ | Contribute to the monthly FOH budget and report departmental performance against it. | — | Tham gia xây dựng ngân sách hằng tháng của bộ phận phục vụ và báo cáo kết quả so với ngân sách đó. |
| /jobs/restaurant-supervisor/ | heading: Kitchen partnership | — | Phối hợp với bếp |
| /jobs/restaurant-supervisor/ | Coordinate with the Head Chef on ticket times, pass management and dining room pacing. | — | Phối hợp với Bếp trưởng về thời gian ra món, điều phối khu pass và nhịp độ phục vụ trong phòng ăn. |
| /jobs/restaurant-supervisor/ | Train the FOH team on dishes, sourcing, dietary restrictions and allergen handling. | — | Đào tạo đội ngũ phục vụ về món ăn, nguồn nguyên liệu, các chế độ ăn kiêng và cách xử lý thông tin dị ứng. |
| /jobs/restaurant-supervisor/ | Feed real-time guest feedback back to the kitchen. | — | Chuyển ngay phản hồi của khách cho bếp. |
| /jobs/restaurant-supervisor/ | heading: Hiring, training & standards | — | Tuyển dụng, đào tạo và tiêu chuẩn |
| /jobs/restaurant-supervisor/ | Interview, hire and onboard FOH team members with the General Director. | — | Cùng Giám đốc điều hành phỏng vấn, tuyển dụng và hướng dẫn nhân viên phục vụ mới. |
| /jobs/restaurant-supervisor/ | Write, document and enforce SOPs for greeting, sequence of service, beverage presentation and upselling. | — | Viết, lưu trữ và đảm bảo thực hiện các SOP về chào đón khách, trình tự phục vụ, cách phục vụ đồ uống và gợi ý bán thêm. |
| /jobs/restaurant-supervisor/ | Coach continuously, run quarterly performance reviews, and manage underperformance fairly and on the record. | — | Kèm cặp thường xuyên, đánh giá hiệu suất hằng quý, và xử lý các trường hợp chưa đạt yêu cầu một cách công bằng, có ghi nhận bằng văn bản. |
| /jobs/restaurant-supervisor/ | heading: Guest relations & reputation | — | Quan hệ với khách và uy tín của nhà hàng |
| /jobs/restaurant-supervisor/ | Act as the escalation point for guest complaints and service recovery. | — | Là đầu mối tiếp nhận khiếu nại của khách và khắc phục sự cố dịch vụ. |
| /jobs/restaurant-supervisor/ | Monitor and respond to Google, TripAdvisor and social reviews. | — | Theo dõi và phản hồi các đánh giá trên Google, TripAdvisor và mạng xã hội. |
| /jobs/restaurant-supervisor/ | Support marketing on the floor — promotions, content capture and guest follow-up. | — | Hỗ trợ marketing ngay tại nhà hàng — chương trình khuyến mãi, ghi hình nội dung và chăm sóc khách sau bữa ăn. |
| /jobs/restaurant-supervisor/ | Ensure compliance with food safety standards and responsible alcohol service. | — | Đảm bảo tuân thủ tiêu chuẩn an toàn thực phẩm và phục vụ rượu bia có trách nhiệm. |
| /jobs/restaurant-supervisor/ | heading: First 90 days | — | 90 ngày đầu tiên |
| /jobs/restaurant-supervisor/ | **Days 1–30.** Learn the menu, wine and cocktail list to service standard. Work every FOH position. | — | **Ngày 1–30.** Nắm vững thực đơn, danh sách vang và cocktail theo tiêu chuẩn phục vụ. Làm qua mọi vị trí của bộ phận phục vụ. |
| /jobs/restaurant-supervisor/ | **Days 31–60.** Own the roster, the daily closeout and the open/close routine. Document the sequence of service. | — | **Ngày 31–60.** Phụ trách lịch làm việc, việc chốt sổ hằng ngày và quy trình mở, đóng cửa. Viết thành văn bản trình tự phục vụ. |
| /jobs/restaurant-supervisor/ | **Days 61–90.** Hold labour cost against the monthly target for a full month and have a written FOH SOP pack in use. | — | **Ngày 61–90.** Giữ chi phí nhân sự theo mục tiêu hằng tháng trong trọn một tháng và đưa bộ SOP bằng văn bản của bộ phận phục vụ vào sử dụng. |
| /jobs/restaurant-supervisor/ | heading: How we measure | — | Tiêu chí đánh giá |
| /jobs/restaurant-supervisor/ | FOH labour cost against the monthly target | — | Chi phí nhân sự của bộ phận phục vụ so với mục tiêu hằng tháng |
| /jobs/restaurant-supervisor/ | Average spend per guest and beverage attachment rate | — | Mức chi tiêu trung bình mỗi khách và tỷ lệ khách gọi kèm đồ uống |
| /jobs/restaurant-supervisor/ | Google and TripAdvisor rating and review volume | — | Điểm đánh giá và số lượng đánh giá trên Google và TripAdvisor |
| /jobs/restaurant-supervisor/ | Covers per service and table turn time | — | Số khách mỗi ca và thời gian xoay vòng bàn |
| /jobs/restaurant-supervisor/ | FOH team retention and training completion | — | Tỷ lệ giữ chân nhân viên bộ phận phục vụ và mức độ hoàn thành đào tạo |
| /jobs/restaurant-supervisor/ | Stock variance on beverage and breakage | — | Chênh lệch tồn kho đồ uống và tỷ lệ đổ vỡ |
| /jobs/restaurant-supervisor/ | heading: Essential | — | Yêu cầu bắt buộc |
| /jobs/restaurant-supervisor/ | 3+ years of progressive front-of-house leadership (Supervisor, Floor Captain, Assistant Manager or Shift Lead) in a high-volume restaurant, wine bar or casual fine-dining venue. | — | Có từ 3 năm kinh nghiệm trở lên ở các vị trí quản lý tiền sảnh với trách nhiệm tăng dần (Giám sát, Floor Captain, Trợ lý Quản lý hoặc Trưởng ca) tại nhà hàng đông khách, wine bar hoặc nhà hàng casual fine-dining. |
| /jobs/restaurant-supervisor/ | Proven commercial experience: rostering, labour cost control, inventory and shift reconciliation. | — | Có kinh nghiệm thực tế về mặt kinh doanh: xếp lịch làm việc, kiểm soát chi phí nhân sự, quản lý hàng tồn kho và đối soát ca. |
| /jobs/restaurant-supervisor/ | Comfortable being the most senior person in the building — able to make decisions, handle incidents and close the venue. | — | Tự tin khi là người phụ trách cao nhất tại nhà hàng — có thể tự ra quyết định, xử lý sự cố và đóng cửa nhà hàng. |
| /jobs/restaurant-supervisor/ | Fluent Vietnamese and professional working English — comfortable hosting international guests. | — | Thành thạo tiếng Việt và sử dụng tốt tiếng Anh trong công việc — tự tin tiếp đón khách quốc tế. |
| /jobs/restaurant-supervisor/ | Confident with POS and reservation systems, and with Excel or Google Sheets. | — | Sử dụng thành thạo hệ thống POS và hệ thống đặt bàn, cùng Excel hoặc Google Sheets. |
| /jobs/restaurant-supervisor/ | Available for split shifts, evenings, weekends and public holidays, including Tết trading. | — | Sẵn sàng làm ca gãy, buổi tối, cuối tuần và ngày lễ, bao gồm cả dịp Tết. |
| /jobs/restaurant-supervisor/ | heading: Nice to have | — | Ưu tiên |
| /jobs/restaurant-supervisor/ | Wine, cocktail or barista knowledge — WSET Level 2 or equivalent. | — | Có kiến thức về vang, cocktail hoặc pha chế cà phê — WSET Level 2 hoặc tương đương. |
| /jobs/restaurant-supervisor/ | Experience opening or relaunching a venue. | — | Có kinh nghiệm khai trương hoặc tái khởi động một nhà hàng. |
| /jobs/restaurant-supervisor/ | Experience managing a venue’s social media or review channels. | — | Có kinh nghiệm quản lý mạng xã hội hoặc các kênh đánh giá của nhà hàng. |
| /jobs/restaurant-supervisor/ | heading: Pay and benefits | — | Lương và phúc lợi |
| /jobs/restaurant-supervisor/ | heading: Pay | — | Mức lương |
| /jobs/restaurant-supervisor/ | **Base salary:** 16,000,000 – 20,000,000 VND gross per month, set on experience. | — | **Lương cơ bản:** 16.000.000 – 20.000.000 VNĐ gross/tháng, tùy kinh nghiệm. |
| /jobs/restaurant-supervisor/ | **Service charge & tips:** 2,000,000 – 4,000,000 VND per month from the venue’s 5% service charge and FOH tip pool, paid quarterly, starting once we open. | — | **Phí phục vụ & tip:** 2.000.000 – 4.000.000 VNĐ/tháng (từ 5% phí phục vụ của nhà hàng và quỹ tip của bộ phận phục vụ), chi trả theo quý, bắt đầu khi nhà hàng mở cửa. |
| /jobs/restaurant-supervisor/ | **Typical monthly total:** 18,000,000 – 24,000,000 VND once the estimated service charge share is included, before the quarterly bonus. | — | **Tổng thu nhập hằng tháng (ước tính):** 18.000.000 – 24.000.000 VNĐ (đã bao gồm phần phí phục vụ dự kiến, chưa gồm thưởng quý). |
| /jobs/restaurant-supervisor/ | **Performance bonus:** quarterly KPI bonus of up to 10% of quarterly base salary. | — | **Thưởng hiệu suất:** thưởng KPI theo quý, tối đa 10% lương quý. |
| /jobs/restaurant-supervisor/ | 13-month bonus according to company KPIs. | — | Thưởng tháng 13 dựa theo chỉ số KPI của công ty. |
| /jobs/restaurant-supervisor/ | Annual salary review based on performance. | — | Xét tăng lương hằng năm dựa trên hiệu suất làm việc. |
| /jobs/restaurant-supervisor/ | **Probation:** 30 days at 85% of base salary. | — | **Thử việc:** 30 ngày, hưởng 85% lương cơ bản. |
| /jobs/restaurant-supervisor/ | heading: Benefits | — | Phúc lợi |
| /jobs/restaurant-supervisor/ | Full employer contribution to compulsory Social, Health and Unemployment Insurance (BHXH, BHYT, BHTN) from the start of your labour contract. | — | Công ty đóng đầy đủ phần của người sử dụng lao động cho BHXH, BHYT, BHTN bắt buộc kể từ khi hợp đồng lao động bắt đầu. |
| /jobs/restaurant-supervisor/ | 12 days paid annual leave a year, plus 1 additional day per 3 years of service, subject to company policy. | — | 12 ngày phép năm có lương, cộng 1 ngày cho mỗi 3 năm làm việc (theo chính sách công ty). |
| /jobs/restaurant-supervisor/ | 11 paid public holidays a year including Tết. Holiday work is paid at statutory premium rates. | — | 11 ngày nghỉ lễ, Tết có hưởng lương trong năm. Làm việc vào ngày lễ được trả lương theo mức quy định của pháp luật. |
| /jobs/restaurant-supervisor/ | Overtime paid in accordance with Vietnamese labour law and company policy. | — | Lương làm thêm giờ được chi trả theo quy định của Bộ luật Lao động và chính sách công ty. |
| /jobs/restaurant-supervisor/ | A staff meal cooked by our kitchen before dinner service. | — | Bữa ăn nhân viên do bếp chuẩn bị trước giờ phục vụ bữa tối. |
| /jobs/restaurant-supervisor/ | Sol T-shirts and a branded half apron provided. Our dress code is black; the T-shirt is not required to start. | — | Được cấp áo phông Sol và tạp dề ngang (half-apron) có logo thương hiệu. Quy định trang phục là màu đen; không bắt buộc mặc áo phông Sol ngay khi mới bắt đầu. |
| /jobs/restaurant-supervisor/ | Staff dining discount across Sol and ASU House Bakery. | — | Giảm giá nhân viên khi dùng bữa tại Sol và ASU House Bakery. |
| /jobs/restaurant-supervisor/ | **Funded qualification:** after 12 months of service, Sol will sponsor WSET Level 3 or the Certified Sommelier examination, in exchange for a 2-year service commitment from the date of sponsorship. | — | **Tài trợ chứng chỉ:** sau 12 tháng làm việc, Sol tài trợ khóa WSET Level 3 hoặc kỳ thi Certified Sommelier, kèm cam kết làm việc 2 năm kể từ thời điểm được tài trợ. |
| /jobs/restaurant-supervisor/ | heading: Schedule | — | Lịch làm việc |
| /jobs/restaurant-supervisor/ | Six shifts a week, 48 hours maximum, one rostered day off. Split shifts, evenings, weekends and public holidays including Tết trading. | — | Sáu ca mỗi tuần, tối đa 48 giờ, một ngày nghỉ theo lịch phân công. Làm ca gãy (chia ca), buổi tối, cuối tuần và ngày lễ, bao gồm cả dịp Tết. |
| /jobs/restaurant-supervisor/ | heading: How to apply | — | Cách thức ứng tuyển |
| /jobs/restaurant-supervisor/ | Applications close Saturday 14 November 2026. We expect you to start in late November 2026. The restaurant is finishing its fit-out, so the exact date will be in your offer letter. Please don’t hand in your notice at your current job until you have it. | — | Hạn chót nhận hồ sơ: thứ Bảy, ngày 14 tháng 11 năm 2026. Dự kiến bạn sẽ bắt đầu đi làm từ cuối tháng 11/2026. Nhà hàng đang hoàn thiện những hạng mục cuối, nên ngày bắt đầu chính xác sẽ được ghi trong thư mời nhận việc. Bạn chưa nên xin nghỉ ở nơi làm việc hiện tại cho đến khi nhận được thư mời. |
| /jobs/restaurant-supervisor/ | Send to careers@sol.pizza with the subject line “Restaurant Supervisor — [Your name]”: | — | Vui lòng gửi hồ sơ đến careers@sol.pizza với tiêu đề “Restaurant Supervisor — [Tên của bạn]”, bao gồm: |
| /jobs/restaurant-supervisor/ | Your CV. | — | Sơ yếu lý lịch (CV) của bạn. |
| /jobs/restaurant-supervisor/ | A short note (100 words is plenty) on the best service you have ever led or received, and why. | — | Một đoạn ngắn (khoảng 100 từ) về ca phục vụ tốt nhất bạn từng dẫn dắt hoặc từng trải nghiệm, và vì sao. |
| /jobs/restaurant-supervisor/ | heading: Our process | — | Quy trình tuyển dụng |
| /jobs/restaurant-supervisor/ | Application review within 5 working days → 30-minute conversation → paid trial shift → offer. We reply to every applicant. | — | Xét duyệt hồ sơ trong vòng 5 ngày làm việc → Trao đổi 30 phút → Buổi làm thử (trial shift) có trả lương → Đưa ra đề nghị tuyển dụng. Chúng tôi phản hồi tất cả các ứng viên. |

No longer on the site:

- `/jobs/`: “Giám sát nhà hàng · Tháng 9 năm 2026” under “Vừa tuyển xong”.
- `/vi/jobs/restaurant-supervisor`: the old page, with “Vị trí này đã tuyển xong. Cảm ơn tất cả các bạn đã ứng tuyển.” and “Bản mô tả công việc này chỉ có bằng tiếng Anh.” Both lines stay on the two other filled roles. The address without the slash now leads to the new page.

Questions for Linh:

1. **“Giám đốc điều hành”** for General Director: the applicant privacy notice already calls that person this. Is it the title you want on the job description?
2. **“Quản lý khu phục vụ”**, the new group on `/jobs/`, sits right above “Bộ phận phục vụ”. Do the two read clearly next to each other?
3. **The words left in English** in the Supervisor’s description: POS, SOP, KPI, wine bar, casual fine-dining, Floor Captain, trial shift. Are they how the trade says it here?

## Online booking: the ResDiary widget, 4 Nov 2026

The booking form is on `/booking/` and `/vi/booking/`, in a frame from ResDiary. There’s one widget, in English, so the form itself stays in English on the Vietnamese page for now; its words are ResDiary’s, not in this file. The lines marked “(once online booking is live)” in the 13 Oct sections below are live now too: the phone bar’s Gọi, “Không đặt được qua biểu mẫu?” under the form, and the page’s description. The opening-week form (Giữ bàn cho tôi trong tuần khai trương) comes off `/booking/`. These are the lines that weren’t in this file yet. Where a line changed, the old English is in brackets.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /booking/ | lead: Book online below, or call or email us. (was: Online booking opens closer to the day we open. Until then, call or email us and we’ll hold you a table for opening week.) | Chúng tôi sẽ mở đặt bàn trực tuyến khi gần đến ngày khai trương. Từ nay đến lúc đó, bạn cứ gọi điện hoặc gửi email, chúng tôi sẽ giữ bàn cho bạn trong tuần khai trương. | Đặt bàn trực tuyến ngay bên dưới, hoặc gọi điện hay gửi email cho chúng tôi. |
| /booking/ | the form’s frame, its title for screen readers: Book a table at Sol | — | Đặt bàn tại Sol |
| /accessibility/ | full previews only, under Booking: The booking form comes from ResDiary, inside our page. If it gives you any trouble, call us on +84 866 161 600 or write to hello@sol.pizza, and we’ll book for you. (was: To book, call us on +84 866 161 600 or write to hello@sol.pizza, and we’ll look after the rest.) | Để đặt bàn, hãy gọi +84 866 161 600 hoặc viết cho chúng tôi qua hello@sol.pizza, chúng tôi sẽ lo phần còn lại. | Biểu mẫu đặt bàn là của ResDiary, nằm trong trang của chúng tôi. Nếu bạn gặp khó khăn, hãy gọi +84 866 161 600 hoặc viết cho chúng tôi qua hello@sol.pizza, chúng tôi sẽ đặt bàn giúp bạn. |

## The site password: the sign-in page, 6 Nov 2026

A new page at `/login/` and `/vi/login/`, seen only while the site password is on: everyone without the password lands there, from every page but careers. Every line is new, though the two warnings are the back office’s and the button is the footer’s.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /login/ | page title: Sign in — Sol | — | Đăng nhập — Sol |
| /login/ | meta description: Our new site is still being finished. Our careers pages are open to everyone. | — | Trang web mới của chúng tôi vẫn đang được hoàn thiện. Các trang tuyển dụng mở cho tất cả mọi người. |
| /login/ | heading: We’re still working on this site. | — | Chúng tôi vẫn đang hoàn thiện trang web này. |
| /login/ | Until it’s ready, it’s open only to people with the password. | — | Trong thời gian này, trang chỉ mở cho những người có mật khẩu. |
| /login/ | the form: Password · Enter | — | Mật khẩu · Vào trang |
| /login/ | a wrong password: That isn’t the password. Try again. | — | Mật khẩu chưa đúng. Hãy thử lại. |
| /login/ | too many tries: Too many tries. Wait 15 minutes, then try again. | — | Bạn đã thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại. |
| /login/ | You stay signed in on this device for 30 days. | — | Bạn sẽ được giữ đăng nhập trên thiết bị này trong 30 ngày. |
| /login/ | Looking for a job at Sol? Our careers pages are open to everyone. | — | Bạn đang tìm việc tại Sol? Các trang tuyển dụng của chúng tôi mở cho tất cả mọi người. |
| /login/ | the button: Work with us | — | Tuyển dụng |

## The back office: item requests, 31 Oct 2026

Staff now ask for items only: the purchase request has no supplier, brand, price or estimate any more, as management chooses the supplier and the brand when they order. These are the back office’s new and changed lines. The 29 Oct section below keeps the lines that stay as they were; the ones that went (the supplier, the Order Guide, prices, the estimate, Arman’s ✅) are gone from it. Since 12 Nov the requests go to Google Chat (the section at the top): the lines that said Slack or #supply are there now, with what they said before. Where a line changed, the old English is in brackets.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /backoffice/purchase/ | under Items: Write what you need, not the brand or the supplier: management chooses those when they order. Use the note for size, ripeness or what it’s for. (was: Pick from the supplier’s list, in English or Vietnamese, or type an item that isn’t on it: it goes without a price.) | Chọn từ danh sách của nhà cung cấp, bằng tiếng Anh hoặc tiếng Việt, hoặc tự nhập mặt hàng chưa có trong danh sách: mặt hàng đó sẽ không có giá. | Ghi mặt hàng cần mua, không cần ghi thương hiệu hay nhà cung cấp: quản lý sẽ chọn khi đặt hàng. Dùng ô ghi chú cho kích cỡ, độ chín hoặc món sẽ dùng. |
| /backoffice/purchase/ | each item, the units: Choose… · kg · g · L · ml · pc · pack · box · bottle · can · jar · bag · sack · bunch · tray · case · roll · Other… | — | Chọn… · kg · g · L · ml · cái · gói · hộp · chai · lon · hũ · túi · bao · bó · khay · thùng · cuộn · Khác… |
| /backoffice/purchase/ | each item: Other unit (the box Other… opens) · in the item’s note until something is typed: Size, ripeness, what it’s for | — | Đơn vị khác · Kích cỡ, độ chín, dùng cho món gì |
| /backoffice/purchase/ | in the message on the page, where Google Chat will show the approver’s name: @Kitchen approver · @Bar & FOH approver | — | @người duyệt của Bếp · @người duyệt của Bar và Sảnh |
| /backoffice/purchases/ | each request: Not sent (was: Not sent: Slack failed) | Chưa gửi: lỗi Slack | Chưa gửi |
| /backoffice/purchases/ | each request, its items, with the units as on the form: Basil — 4 bunch (big leaves) | — | Basil — 4 bó (big leaves) |
| Supply | the message in Google Chat, each line in both languages: 📝 YÊU CẦU MUA HÀNG / PURCHASE REQUEST · Bộ phận / Station · Cần lúc / Needed by · Hàng / Items · Người yêu cầu / Requested by · Ghi chú / Note · Duyệt / Approve · Đặt hàng / Ordering: quản lý chọn NCC và thương hiệu / management picks the supplier and brand · Gửi từ sol.pizza/backoffice · Ref; a unit as 4 bó/bunch | — | YÊU CẦU MUA HÀNG · Bộ phận · Cần lúc · Hàng · Người yêu cầu · Ghi chú · Duyệt · Đặt hàng: quản lý chọn NCC và thương hiệu · Gửi từ sol.pizza/backoffice |

The message’s lines are the brief’s, and never change once it’s live: an agent may read Supply by them. If one reads wrong, say so before it goes live.

Questions for Linh (the three under 29 Oct are still open):

4. **The units**: cái, gói, hộp, chai, lon, hũ, túi, bao, bó, khay, thùng, cuộn, and Khác… for Other. Are they the words the kitchen and the bar use (thùng for a case, khay for a tray, bao for a sack)? They show on the form, on Recent requests and in the message in Supply (as thùng/case), so they’re best settled before the team starts.

## The back office: purchase requests, 29 Oct 2026

New pages for the team, behind the staff password and out of search: the back office’s home (`/backoffice/`), its sign-in page, the purchase request (`/backoffice/purchase/`) and the recent requests (`/backoffice/purchases/`). Every line was new. Since 31 Oct staff ask for items only (the section above): the lines that went with the supplier, the Order Guide, prices and the estimate are gone, from the pages and from this table, and the lines that changed are above, with what they said before. Since 12 Nov the requests go to Google Chat: the lines that said Slack or #supply are in the section at the top. Numbers follow the language, as in the kitchen (2.5 in English, 2,5 in Vietnamese). Items and people’s names show as staff type them.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /backoffice/ | eyebrow: Staff only · heading and page title: Back office; Back office — Sol | — | Dành cho nhân viên · Nội bộ; Nội bộ — Sol |
| /backoffice/ | lead: Sol’s tools for the team. · meta description: Sol’s back office: tools for the team. | — | Công cụ của Sol dành cho nhân viên. · Trang nội bộ của Sol: công cụ cho nhân viên. |
| all four | menu: Back office · Purchase request · Recent requests · Sign out | — | Nội bộ · Yêu cầu mua hàng · Yêu cầu gần đây · Đăng xuất |
| /backoffice/ | Dough (kitchen) · The dough calculator and the dough log. They have their own password. | — | Bột (bếp) · Công cụ tính bột và nhật ký bột. Có mật khẩu riêng. |
| /backoffice/login/ | eyebrow on the other back-office pages: Back office · page title: Sign in — Sol back office | — | Nội bộ · Đăng nhập — Nội bộ Sol |
| /backoffice/login/ | The back office is for Sol’s team. Ask a manager for the staff password. · meta description: Sign in to Sol’s back office. | — | Trang nội bộ dành cho nhân viên Sol. Hãy hỏi quản lý để biết mật khẩu nhân viên. · Đăng nhập vào trang nội bộ của Sol. |
| /backoffice/login/ | Staff password (the other lines as the kitchen’s sign-in page) | — | Mật khẩu nhân viên |
| /backoffice/purchase/ | heading and page title: Purchase request; Purchase request — Sol | — | Yêu cầu mua hàng; Yêu cầu mua hàng — Sol |
| /backoffice/purchase/ | without JavaScript: The form needs JavaScript. Turn it on in the browser’s settings. | — | Biểu mẫu này cần JavaScript. Hãy bật JavaScript trong cài đặt trình duyệt. |
| /backoffice/purchase/ | The back office isn’t set up on this copy of the site. | — | Trang nội bộ chưa được thiết lập trên bản này của trang. |
| /backoffice/purchase/ | The request · Requested by | — | Yêu cầu · Người yêu cầu |
| /backoffice/purchase/ | Station: Kitchen · Bar · FOH | — | Bộ phận: Bếp · Bar · Sảnh |
| /backoffice/purchase/ | Needed by · Day · Time (optional) | — | Cần lúc · Ngày · Giờ (không bắt buộc) |
| /backoffice/purchase/ | Items | — | Hàng |
| /backoffice/purchase/ | each item: Item 1 · Remove (for screen readers: Remove item 1) · Item · Quantity · Unit · Note (optional) | — | Hàng 1 · Xóa (Xóa hàng 1) · Hàng · Số lượng · Đơn vị · Ghi chú (không bắt buộc) |
| /backoffice/purchase/ | Add an item · 30 items at most. Send the rest as another request. · Note | — | Thêm hàng · Tối đa 30 mặt hàng. Hãy gửi phần còn lại trong một yêu cầu khác. · Ghi chú |
| /backoffice/purchase/ | Preview the message | — | Xem trước tin nhắn |
| /backoffice/purchase/ | Check the marked boxes. · Writing the message… · Sending… | — | Kiểm tra lại các ô được đánh dấu. · Đang soạn tin nhắn… · Đang gửi… |
| /backoffice/purchase/ | It’s still being sent. Wait a moment, then send it again: it won’t be posted twice. | — | Yêu cầu vẫn đang được gửi. Hãy đợi một chút rồi gửi lại: yêu cầu sẽ không bị đăng hai lần. |
| /backoffice/purchase/ | Couldn’t send it. Check the connection and try again: it won’t be posted twice. | — | Chưa gửi được. Hãy kiểm tra kết nối và thử lại: yêu cầu sẽ không bị đăng hai lần. |
| /backoffice/purchase/ | You’ve been signed out. Sign in in a new tab, then send it again here. | — | Bạn đã bị đăng xuất. Hãy đăng nhập ở một thẻ mới, rồi gửi lại ở đây. |
| /backoffice/purchase/ | sent: Ref REQ-261105-2143 · New request | — | Mã REQ-261105-2143 · Yêu cầu mới |
| /backoffice/purchase/ | a dry run: This copy of the site only pretends to post. The message it would have posted: | — | Bản này của trang chỉ chạy thử, không đăng thật. Tin nhắn lẽ ra sẽ được đăng: |
| /backoffice/purchases/ | heading and page title: Recent requests; Recent requests — Sol | — | Yêu cầu gần đây; Yêu cầu gần đây — Sol |
| /backoffice/purchases/ | The list needs JavaScript. … · Loading… · No requests yet. Send one from the purchase request. | — | Danh sách cần JavaScript. … · Đang tải… · Chưa có yêu cầu nào. Hãy gửi một yêu cầu từ trang yêu cầu mua hàng. |
| /backoffice/purchases/ | Couldn’t load the list. Check the connection and reload the page. · You’ve been signed out. Sign in again. | — | Không tải được danh sách. Hãy kiểm tra kết nối và tải lại trang. · Bạn đã bị đăng xuất. Đăng nhập lại. |
| /backoffice/purchases/ | each request: Dry run · Sending | — | Chạy thử · Đang gửi |
| /backoffice/purchases/ | each request: Station · Needed by · Items | — | Bộ phận · Cần lúc · Hàng |

Questions for Linh:

1. **“Nội bộ”** for Back office (the eyebrow, the menu and the page titles): clear to the team, or would “Văn phòng” or “Quản lý” read better?
2. **“Sảnh”** for FOH (front of house): the word the team uses? (“Danh mục hàng”, the Order Guide’s name, went with it on 31 Oct.)
3. **“Xóa”** on the purchase request (as asked for), while the dough log says “Xoá”: keep both, or make them the same?

## Search: structured data, 13 Oct 2026

Nothing new to read on the pages. What search engines read changes: the restaurant's details, the menus, the Eclipse editions and each page's breadcrumb now come in the page's language. The Vietnamese is the site's own: the address as on the pages (Số 7, Ngõ 88 Quảng An, Tây Hồ, Hà Nội), the home page's description, the menus' section names and descriptions, the page titles (for the breadcrumbs), and each Eclipse edition's own summary once it has one. The menus' names in it: Sol: Món ăn · Sol: Vang · Sol: Quầy bar; a wine's two prices: ly · chai. How guests pay, once it's set, comes from the Vietnamese half of `PAYMENT_ACCEPTED` in `build/gen.py`, which also answers “Thanh toán” on /vi/visit-us/: please read it then.

## Photographs, 13 Oct 2026

The photos come with their own alt text, in English and Vietnamese, written in `build/media.json` as each one is added: please read each photo's `alt_vi` when it arrives. The site's own new lines:

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /press/ | Photographs · Photo: (the photographer) · Full size | — | Hình ảnh · Ảnh: (tên nhiếp ảnh gia) · Ảnh gốc |
| /press/ | each Full size link, for screen readers: Full size: (the photo's alt text) | — | Ảnh gốc: (alt_vi của ảnh) |
| every page with a gallery | its label for screen readers: Photographs | — | Hình ảnh |
| full previews only | a photo still to come: Photo `slot`: what to shoot (2:1 wide, 4:5 on a phone, up to 3) | — | Ảnh `slot`: … (2:1 trên màn hình rộng, 4:5 trên điện thoại, tối đa 3 ảnh) |

## The home page, events, press and the pages to come, 13 Oct 2026

The home page in a new order, Events (Eclipse), Press, and pages built ahead of their content. Lines marked “(full previews only)” wait for content or for the lawyer, and aren't on sol.pizza until then; “(once open)” and “(once priced)” appear from opening day, or once the menu has its prices.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| / | eyebrow: Italian-American · Tây Hồ, Hanoi (the opening date moves under the buttons) | Sắp khai trương · Tây Hồ, Hà Nội | Ẩm thực Ý–Mỹ · Tây Hồ, Hà Nội |
| / | under the buttons: Opening soon; (with a date) Opening Thursday 5 November; (once open) Open today, 5pm–11pm · Closed today · Tuesday to Sunday, 5pm–11pm | — | Sắp khai trương; Khai trương thứ Năm 05/11; Hôm nay mở cửa 17:00 – 23:00 · Hôm nay nghỉ · Thứ Ba đến Chủ Nhật, 17:00 – 23:00 |
| / | three ways in: Menu · Pizza from the wood oven, pasta made in-house and 26 wines by the glass. · See the menu | — | Thực đơn · Pizza từ lò củi, mì Ý làm tại nhà hàng và 26 loại vang theo ly. · Xem thực đơn |
| / | Private dining · Seven or more, or a night that’s all yours. · Tell us about it | — | Tiệc riêng · Từ bảy người trở lên, hay một buổi tối chỉ dành riêng cho bạn. · Cho chúng tôi biết |
| / | Events · Eclipse is Sol’s pop-up series. · See what’s on (and, if a page is taken down, Visit · No 7, Lane 88 Quang An, Tây Hồ: how to find us. · Find us) | — | Sự kiện · Eclipse là chuỗi sự kiện pop-up của Sol. · Xem lịch sự kiện (Ghé thăm · Số 7, ngõ 88 Quảng An, Tây Hồ: đường đến Sol. · Tìm chúng tôi) |
| / | the story: Our story · We closed Sol Pizza to build Sol. · (the lead, moved from the top) · Read our story | (as on About) | (as on About) · Đọc câu chuyện của chúng tôi |
| / | the next Eclipse: Eclipse · First edition · Friday 23 and Saturday 24 October 2026 · Eclipse is Sol’s pop-up series. Details soon. · More on Eclipse | — | Eclipse · Lần thứ nhất · Thứ Sáu 23/10 và Thứ Bảy 24/10/2026 · Eclipse là chuỗi sự kiện pop-up của Sol. Thông tin chi tiết sẽ sớm được cập nhật. · Xem thêm về Eclipse |
| / | the newsletter, now in the page (the footer's lines) and a visit block: Visit · Directions · Hours and address | — | Ghé thăm · Chỉ đường · Giờ mở cửa và địa chỉ |
| / | press quotes (full previews only): [A quote from a review, to come] · [Who, where, when] | — | [Trích dẫn từ một bài đánh giá, sẽ cập nhật] · [Ai, ở đâu, khi nào] |
| every page | header tab, now that its page exists: Events; footer, More: Press; (once public) Gift cards · Accessibility, and Privacy becomes the guests' notice with Applicant privacy beside it; the last line (once set): Tax code … | — | Sự kiện; Báo chí; Thẻ quà tặng · Hỗ trợ tiếp cận; Quyền riêng tư · Bảo mật cho ứng viên; MST … |
| /events/ | new page: Events · Eclipse · Eclipse is Sol’s pop-up series. · Coming up · Past editions | — | Sự kiện · Eclipse · Eclipse là chuỗi sự kiện pop-up của Sol. · Sắp diễn ra · Các lần trước |
| /events/ | each edition: Eclipse · First edition (Second … Tenth; then Edition 11) · its nights (three or more: Friday 23, Saturday 24 and Sunday 25 October 2026) · Details soon. · More | — | Eclipse · Lần thứ nhất (hai … mười; then Lần thứ 11) · Thứ Sáu 23/10 và Thứ Bảy 24/10/2026 (Thứ Sáu 23/10, Thứ Bảy 24/10 và Chủ Nhật 25/10/2026) · Thông tin chi tiết sẽ sớm được cập nhật. · Xem thêm |
| /events/ | when none is coming up: Nothing announced just now. Sign up for news by email, at the foot of the page, to hear about the next one. | — | Hiện chưa có lịch mới. Hãy đăng ký nhận tin qua email ở cuối trang để biết về lần tiếp theo. |
| /events/ | page title and description: Events — Sol, Tây Hồ · Eclipse, Sol’s pop-up series, at No 7, Lane 88 Quang An, Tây Hồ, Hanoi: what’s coming up, and what’s been. | — | Sự kiện — Sol, Tây Hồ · Eclipse, chuỗi sự kiện pop-up của Sol tại số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội: những gì sắp diễn ra và đã diễn ra. |
| /events/eclipse-1/ | an edition's page, once it has its line: When · Where · Sol, (the address) · Price · 850,000 VND a person · In the kitchen · The menu · Book · Book by email · This edition is over. · All editions | — | Thời gian · Địa điểm · Sol, (địa chỉ) · Giá · 850.000 đồng/người · Trong bếp · Thực đơn · Đặt chỗ · Đặt chỗ qua email · Eclipse lần này đã kết thúc. · Xem tất cả các lần Eclipse |
| /visit-us/ | Good to know, the questions waiting for answers (full previews only): Big groups · Getting here and parking · Step-free access and the lift · Paying · Bringing your own wine · What to wear · Dogs · Smoking; under the hours: Last orders [to come] | — | Nhóm đông · Đường đến và chỗ gửi xe · Lối vào không bậc thềm và thang máy · Thanh toán · Mang rượu vang riêng · Trang phục · Mang theo chó · Hút thuốc; Nhận gọi món đến [sẽ cập nhật] |
| /menu/ … | (once priced) Prices in Vietnamese đồng (VND). · a wine's prices: glass 120,000 · bottle 650,000 · Menu updated 13 October 2026. The wine page's last line drops “Prices are on the printed list in the room.” | — | Giá tính bằng đồng (VND). · ly 120.000 · chai 650.000 · Thực đơn cập nhật ngày 13/10/2026. (and drops “Giá có trên danh sách in tại nhà hàng.”) |
| /menu/ | the marks explained, English only: Veg vegetarian (Chay and Cay say it already) | — | — |
| /menu/ | (once some dishes are priced) the first-draft note loses “and prices here once they’re set” | (the note) | (the note, without “và giá sẽ được đăng ở đây khi đã chốt”) |
| /about/ | (full previews only) The dough · [The flours, the fermentation and the bake, in the kitchen’s words, to come] · the team's cards: Portrait · [A few lines, to come] · [What closing Sol Pizza meant to us, to come] | — | Bột bánh · [Bột mì, thời gian ủ và cách nướng, theo lời của bếp, sẽ cập nhật] · Chân dung · [Vài dòng giới thiệu, sẽ cập nhật] · [Việc đóng cửa Sol Pizza có ý nghĩa thế nào với chúng tôi, sẽ cập nhật] |
| /press/ | new page: Press · For the press · The facts, the logo, and who to ask. · The facts · The logo · Who to ask | — | Báo chí · Dành cho báo chí · Thông tin, logo và đầu mối liên hệ. · Thông tin · Logo · Liên hệ |
| /press/ | the facts: Name · What it is: An Italian-American restaurant: pizza from a wood-fired oven, pasta made in-house, and 30 wines, 26 of them by the glass. · Where · Opening: Soon · Hours · The oven: A Pavesi wood-fired oven, built in Italy. · Before Sol: Sol Pizza, in Tây Hồ until last year. · The kitchen: Ngọc runs the kitchen. · The company · Online | — | Tên · Sol là gì: Nhà hàng Ý–Mỹ: pizza lò củi, mì Ý làm tại nhà hàng và 30 loại vang, 26 loại có phục vụ theo ly. · Địa chỉ · Khai trương: Sắp tới · Giờ mở cửa · Lò nướng: Lò củi Pavesi, chế tác tại Ý. · Trước Sol: Sol Pizza, ở Tây Hồ cho đến năm ngoái. · Bếp: Ngọc phụ trách bếp. · Công ty · Trực tuyến |
| /press/ | In Sol red. Please use it as it is: don’t recolour, stretch or redraw it. · Download the logo (SVG) · Write to hello@sol.pizza. | — | Màu đỏ Sol. Vui lòng dùng nguyên bản: không đổi màu, kéo giãn hay vẽ lại. · Tải logo (SVG) · Hãy viết cho chúng tôi qua hello@sol.pizza. |
| /press/ | page title and description: Press — Sol, Tây Hồ · Sol for the press: the facts, the logo, and who to ask. An Italian-American restaurant at No 7, Lane 88 Quang An, Tây Hồ, Hanoi. | — | Báo chí — Sol, Tây Hồ · Thông tin về Sol dành cho báo chí: thông tin, logo và đầu mối liên hệ. Nhà hàng Ý–Mỹ tại số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. |
| /gift-cards/ | (full previews only) Gift cards · Give someone dinner at Sol · A gift card for Sol, in Tây Hồ. · Values · How long a card lasts · How to buy one: At the restaurant, or by email: write to hello@sol.pizza. | — | Thẻ quà tặng · Tặng một bữa tối tại Sol · Thẻ quà tặng của Sol, ở Tây Hồ. · Mệnh giá · Thời hạn sử dụng · Cách mua: Tại nhà hàng, hoặc qua email: hãy viết cho chúng tôi qua hello@sol.pizza. |
| /privacy/guests/ | (full previews only) the guest privacy notice, a draft for the lawyer: Your privacy as our guest (also its page title) · What we keep, and why · Allergies and dietary needs · Who handles it for us · How long we keep it · Your rights · Questions. Every line is new; read it on the full preview | — | Quyền riêng tư của khách · Chúng tôi lưu gì, và vì sao · Dị ứng và chế độ ăn · Ai xử lý thông tin cho chúng tôi · Chúng tôi lưu trong bao lâu · Quyền của bạn · Câu hỏi |
| /accessibility/ | (full previews only) the accessibility statement, a draft for the lawyer: Accessibility · The website · Booking · The restaurant · Tell us. Every line is new; read it on the full preview | — | Hỗ trợ tiếp cận · Trang web · Đặt bàn · Nhà hàng · Hãy cho chúng tôi biết |
| /404 | It may have moved. Try one of these: (then the main pages) | — | Có thể trang đã được chuyển. Bạn hãy thử một trong những trang sau: |
| share cards | Events, new: Events · Tây Hồ, Hanoi / Eclipse, Sol’s pop-up series. | — | Sự kiện · Tây Hồ, Hà Nội / Eclipse, chuỗi pop-up của Sol. |

Questions for Linh:

1. **Pop-up.** “Eclipse là chuỗi sự kiện pop-up của Sol”: keep the English “pop-up”, as Hanoi restaurants do?
2. **The home eyebrow.** “Ẩm thực Ý–Mỹ · Tây Hồ, Hà Nội”: right for the first line a guest reads?
3. **The legal drafts.** “Quyền riêng tư của khách” and “Hỗ trợ tiếp cận” as titles; and the two drafts' wording, on the full preview, before the lawyer sees them.

## Booking, private dining and enquiries, 13 Oct 2026

A new page for groups and private dining, forms that write an email (the guest's email app opens with the details filled in, in the page's language), and a newsletter sign-up in every page's footer. Lines marked “(once online booking is live)” appear when the ResDiary widget goes on `/booking/`; “(full previews only)” are sections waiting for their content, never on sol.pizza until it arrives.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page | header tab, now that its page exists: Private dining | — | Tiệc riêng |
| every page | footer: News from Sol · Events, new dishes and the next Eclipse, by email, now and then. · Sign up by email | — | Tin từ Sol · Sự kiện, món mới và Eclipse kế tiếp, thỉnh thoảng gửi qua email. · Đăng ký qua email |
| every page | the email the sign-up writes: Please add this email address to Sol’s newsletter. | — | Vui lòng thêm địa chỉ email này vào danh sách nhận tin của Sol. |
| every page | phone bar (once online booking is live): Zalo on Vietnamese pages, once we have the Zalo number; Call until then | — | Zalo; Gọi |
| /private-dining/ | new page: Private dining · Groups and private dining · For seven or more, or a night that’s all yours: tell us what you have in mind, and we’ll come back to you. | — | Tiệc riêng · Nhóm đông và tiệc riêng · Từ bảy người trở lên, hay một buổi tối chỉ dành riêng cho bạn: hãy cho chúng tôi biết bạn muốn tổ chức thế nào, chúng tôi sẽ liên hệ lại. |
| /private-dining/ | Tell us about it · The date, how many of you, and anything we should know. We’ll write back with what we can do. | — | Cho chúng tôi biết về buổi tiệc · Ngày nào, bao nhiêu người, và những điều chúng tôi nên biết. Chúng tôi sẽ phản hồi và cho bạn biết những gì chúng tôi có thể sắp xếp. |
| /private-dining/ | the form: Name · Phone or Zalo · Email · Date · Number of guests · The occasion · Budget per person · Anything else · (optional) · Send by email | — | Họ tên · Điện thoại hoặc Zalo · Email · Ngày · Số khách · Dịp tổ chức · Ngân sách mỗi người · Thông tin thêm · (không bắt buộc) · Gửi qua email |
| /private-dining/ | full previews only: The spaces (Ground floor · Upstairs · The whole restaurant) · Set menus (Menus and prices) · Minimum spend (For a private space) · [to come] | — | Không gian (Tầng 1 · Tầng 2 · Cả nhà hàng) · Thực đơn set (Thực đơn và giá) · Mức chi tối thiểu (Cho một không gian riêng) · [sẽ cập nhật] |
| /private-dining/ | page title and description: Private dining — Sol, Tây Hồ · Groups of seven or more and private dining at Sol, No 7, Lane 88 Quang An, Tây Hồ, Hanoi. Tell us what you have in mind. | — | Tiệc riêng — Sol, Tây Hồ · Nhóm từ bảy người trở lên và tiệc riêng tại Sol, số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. Hãy cho chúng tôi biết bạn muốn tổ chức thế nào. |
| /private-dining/, /booking/ | under each form: This opens your email app with the details filled in: send it from there. Or write to us at hello@sol.pizza. | — | Nút này mở ứng dụng email với nội dung đã điền sẵn: bạn chỉ cần gửi đi. Hoặc viết cho chúng tôi qua hello@sol.pizza. |
| /private-dining/, /booking/ | after Send: Your email app should have opened with your message. If it didn’t, copy the message below and send it to hello@sol.pizza. The box with the message, for screen readers: Your message; in the box: To: · Subject: | — | Ứng dụng email của bạn lẽ ra đã mở với nội dung điền sẵn. Nếu chưa thấy, hãy sao chép nội dung dưới đây và gửi tới hello@sol.pizza.; Nội dung email; Gửi tới: · Tiêu đề: |
| /booking/ | until online booking is live: Hold me a table for opening week · Tell us who’s coming and when, and we’ll write back to confirm. | — | Giữ bàn cho tôi trong tuần khai trương · Hãy cho chúng tôi biết bạn đi mấy người và vào tối nào, chúng tôi sẽ trả lời để xác nhận. |
| /booking/ | its form: Name · Phone or Zalo · Email · Number of guests · Which night, and roughly what time · Anything else · Send by email | — | Họ tên · Điện thoại hoặc Zalo · Email · Số khách · Tối nào, khoảng mấy giờ · Thông tin thêm · Gửi qua email |
| /booking/, /visit-us/ | Seven or more? Tell us about your group and we’ll look after you personally. (The link goes to the private dining form.) | Nhóm từ bảy người trở lên: vui lòng gửi email, chúng tôi sẽ sắp xếp riêng cho bạn. | Nhóm từ bảy người trở lên? Hãy cho chúng tôi biết về nhóm của bạn, chúng tôi sẽ sắp xếp riêng. |
| /booking/ | under the widget (once online booking is live): Trouble with the booking form? Phone · Zalo · email. | — | Không đặt được qua biểu mẫu? (the same links) |
| /booking/ | the contact list (once online booking is live, and once we have the numbers): Zalo · WhatsApp, between Phone and Email | — | Zalo · WhatsApp (names stay as written) |
| /booking/ | full previews only: Before you book · Cancellations · Deposits · How long a table is yours · Booking online · [to come] | — | Trước khi đặt bàn · Hủy bàn · Đặt cọc · Thời gian giữ bàn · Đặt bàn trực tuyến · [sẽ cập nhật] |
| share cards | private dining, new, in both languages: Private dining · Tây Hồ, Hanoi / Groups and private dining. | — | Tiệc riêng · Tây Hồ, Hà Nội / Nhóm đông và tiệc riêng. |

Questions for Linh:

1. **Floors.** The private dining spaces will be named by floor: “Tầng 1” for the ground floor and “Tầng 2” upstairs, as Hanoi counts them. Right, or “Tầng trệt” and “Tầng 1”?
2. **Newsletter.** “Tin từ Sol” for News from Sol, and “danh sách nhận tin” for the newsletter: natural?

## Vietnamese addresses, the new header, cookies, 13 Oct 2026

Every page now has its own Vietnamese address: `/vi/` for the home page, `/vi/menu/`, `/vi/about/` and so on. The Vietnamese is the same as before unless listed here; it just isn't in the English page any more. EN · VI are now links to the same page in the other language. Lines marked “(with a date)” or “(once open)” appear only when the opening date is set, or from opening day.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page | header tabs: Menu · About · Visit (Booking is now the red button; Events and Private dining come with their pages) | Giới thiệu · Thực đơn · Đặt bàn | Thực đơn · Giới thiệu · Ghé thăm |
| every page | header tabs still to come: Events · Private dining | — | Sự kiện · Tiệc riêng |
| every page | red button in the header and the menu sheet: Book; Book a table | — | Đặt bàn; Đặt bàn |
| every page | phone bar: Book · Directions (· Call, once online booking is live); its label for screen readers: Quick actions | — | Đặt bàn · Chỉ đường (· Gọi); Thao tác nhanh |
| every page | footer, More: Booking · Cookies; and Cookie settings at the end of the last line | — | Đặt bàn · Cookie; Cài đặt cookie |
| every page | cookie banner heading: Cookies | — | Cookie |
| every page | cookie banner: We’d like to use analytics cookies to see how the site is used, and advertising cookies to see whether our ads work. The site works the same without them, and you can change your mind any time under Cookie settings. | — | Chúng tôi muốn dùng cookie phân tích để biết trang web được sử dụng ra sao, và cookie quảng cáo để biết quảng cáo của chúng tôi có hiệu quả không. Trang web vẫn hoạt động như bình thường nếu không có chúng, và bạn có thể đổi lựa chọn bất cứ lúc nào ở mục Cài đặt cookie. |
| every page | cookie banner link: Cookie notice | — | Thông báo về cookie |
| every page | cookie banner choices: Analytics — Google Analytics: which pages are read, and how people find us. · Advertising — Meta Pixel: whether our ads on Facebook and Instagram bring people to the site. | — | Phân tích — Google Analytics: những trang nào được đọc, và khách tìm đến chúng tôi bằng cách nào. · Quảng cáo — Meta Pixel: quảng cáo của chúng tôi trên Facebook và Instagram có đưa khách đến trang web không. |
| every page | cookie banner buttons: Accept all · Reject all · Settings · Save choices | — | Đồng ý tất cả · Từ chối tất cả · Tùy chọn · Lưu lựa chọn |
| every page | announcement bar, for screen readers: Announcement · Dismiss | — | Thông báo · Đóng thông báo |
| every page | footer, last orders (once the time is set): Last orders 10pm | — | Nhận gọi món đến 22:00 |
| / | eyebrow (with a date): Opening Thursday 5 November · Tây Hồ, Hanoi; (once open): Tây Hồ, Hanoi | Sắp khai trương · Tây Hồ, Hà Nội | Khai trương thứ Năm 05/11 · Tây Hồ, Hà Nội; Tây Hồ, Hà Nội |
| / | facts, Opening (with a date): Thu 5 Nov; the fact goes once open | Sắp tới | thứ Năm 05/11 |
| / | lead (once open): Sol Pizza closed last year. Sol is open on the same stretch of Tây Hồ with more room: … | Sol Pizza đã đóng cửa năm ngoái. Sol sẽ mở lại ngay trên con phố ấy ở Tây Hồ, … | Sol Pizza đã đóng cửa năm ngoái. Sol đã mở cửa ngay trên con phố ấy ở Tây Hồ, với nhiều không gian hơn: căn bếp rộng hơn, một quầy bar đúng nghĩa và chiếc lò củi Pavesi chế tác tại Ý. |
| / | meta description (with a date): …Sol opens on Thursday 5 November at No 7…; (once open): …26 wines by the glass at No 7, Lane 88 Quang An, Tây Hồ, Hanoi. | …Sol sắp khai trương tại số 7… | …Sol khai trương thứ Năm 05/11 tại số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội.; …26 loại vang theo ly, tại số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. |
| /visit-us/ | new page, from the Booking page: Visit · Find us · Sol is on the first two floors of No 7, Lane 88 Quang An. We’re opening soon. · the hours, address, contact and Good to know, then a Book a table box with the line for seven or more | Ghé thăm · Tìm chúng tôi và đặt bàn · (the rest as on Booking) | Ghé thăm · **Tìm chúng tôi** · (the rest unchanged) |
| /visit-us/ | page title and description: Visit — Sol, Tây Hồ · Sol is at No 7, Lane 88 Quang An Street, Tây Hồ, Hanoi. Open Tuesday to Sunday, 5pm–11pm, from the day we open. | — | Ghé thăm — Sol, Tây Hồ · Sol ở số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. Mở cửa Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương. |
| /booking/ | the page is now the booking box: Reservations · Book a table · the booking line, then phone, email and Instagram | Ghé thăm · Tìm chúng tôi và đặt bàn | Đặt chỗ · Đặt bàn · (the booking line unchanged) |
| /booking/ | under the box: Tuesday to Sunday, 5pm–11pm, from the day we open · the address; link: Hours, address and getting here | — | Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương · Số 7, Ngõ 88 Quảng An, Tây Hồ, Hà Nội; Giờ mở cửa, địa chỉ và đường đến |
| /booking/ | meta description (once online booking is live): … Book online, or call or email us. | — | … Đặt bàn trực tuyến, hoặc gọi điện hay gửi email. |
| /booking/ | lead (once open, until online booking is live): Call or email us and we’ll hold you a table. | — | Hãy gọi điện hoặc gửi email, chúng tôi sẽ giữ bàn cho bạn. |
| /menu/wine/, /menu/bar/ | Good to know, a new last line: We don’t serve alcohol to anyone under 18. If you’ve been drinking, please don’t drive. | — | Không bán rượu, bia cho người dưới 18 tuổi. Đã uống rượu, bia thì không lái xe. |
| /jobs/ | after the round closed: eyebrow Work with us · Tây Hồ, Hanoi; the lead becomes the closed line (already on the cards); meta description: Work with Sol in Tây Hồ, Hanoi. Applications for our opening team closed on Sunday 4 October 2026. | Tuyển dụng · Tây Hồ, Hà Nội; Chúng tôi sắp khai trương. Bếp và khu phục vụ đang tuyển ngay bây giờ…; Chúng tôi đang tuyển Lễ tân (Host)… | Tuyển dụng · Tây Hồ, Hà Nội; Đợt tuyển dụng này đã đóng vào Chủ nhật 04/10/2026. Cảm ơn tất cả các bạn đã ứng tuyển.; Làm việc cùng Sol tại Tây Hồ, Hà Nội. Đợt tuyển đội ngũ khai trương đã đóng vào Chủ nhật 04/10/2026. |
| /about/ | Build it with us: only while a hiring round is open (gone now); We’re still building…: goes on opening day | (unchanged) | (unchanged) |
| /privacy/cookies/ | new page: Privacy · Cookies on sol.pizza · Last updated 13 October 2026 | — | Bảo mật · Cookie trên sol.pizza · Cập nhật lần cuối: 13/10/2026 |
| /privacy/cookies/ | sol.pizza is the website of Sol, a restaurant run by Công ty TNHH Aurelian (Aurelian Company Limited) at No 7, Lane 88 Quang An Street, Tây Hồ, Hanoi. This notice lists what the site keeps in your browser, and the choice you have about it. It follows the Law on Personal Data Protection No. 91/2025/QH15 and Decree 356/2025/ND-CP. | — | sol.pizza là trang web của Sol, nhà hàng do Công ty TNHH Aurelian điều hành tại số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. Thông báo này liệt kê những gì trang web lưu trong trình duyệt của bạn, và lựa chọn của bạn về việc đó, theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 và Nghị định 356/2025/NĐ-CP. |
| /privacy/cookies/ | Always on · The site needs these to remember what you chose. They stay in your browser and tell us nothing about you. | — | Luôn bật · Trang web cần những mục này để nhớ lựa chọn của bạn. Chúng nằm trong trình duyệt của bạn và không cho chúng tôi biết gì về bạn. |
| /privacy/cookies/ | table headings: Name · What it does · How long · Whose | — | Tên · Dùng để làm gì · Lưu bao lâu · Của ai |
| /privacy/cookies/ | rows: Your cookie choice · The language you picked · That you closed an announcement · Security: tells people from automated traffic. Set by Cloudflare, which serves the site. · 12 months · Until you clear it | — | Lựa chọn cookie của bạn · Ngôn ngữ bạn đã chọn · Bạn đã đóng một thông báo · Bảo mật: phân biệt người dùng với truy cập tự động. Do Cloudflare, đơn vị vận hành máy chủ của trang, thiết lập. · 12 tháng · Đến khi bạn xoá |
| /privacy/cookies/ | Analytics: only if you say yes · Google Analytics shows us which pages are read and how people find us. Google may process this data outside Vietnam. · Counts visits, and tells one visitor from another · Up to 2 years | — | Phân tích: chỉ khi bạn đồng ý · Google Analytics cho chúng tôi biết những trang nào được đọc và khách tìm đến chúng tôi bằng cách nào. Google có thể xử lý dữ liệu này ở ngoài Việt Nam. · Đếm lượt truy cập, và phân biệt các khách truy cập · Tối đa 2 năm |
| /privacy/cookies/ | Advertising: only if you say yes · The Meta Pixel tells us whether our ads on Facebook and Instagram bring people to the site. Meta may process this data outside Vietnam. · Recognise a visit that came from one of our ads · Where the visit came from · 90 days | — | Quảng cáo: chỉ khi bạn đồng ý · Meta Pixel cho chúng tôi biết quảng cáo trên Facebook và Instagram có đưa khách đến trang web không. Meta có thể xử lý dữ liệu này ở ngoài Việt Nam. · Nhận biết lượt truy cập đến từ quảng cáo của chúng tôi · Lượt truy cập đến từ đâu · 90 ngày |
| /privacy/cookies/ | Your choice · Nothing in Analytics or Advertising loads until you choose, and the site works the same whichever you choose. Change your mind any time with Cookie settings at the foot of every page: if you take back a yes, we remove those cookies and stop loading the tool. We ask again after 12 months. | — | Lựa chọn của bạn · Không có mục Phân tích hay Quảng cáo nào được tải trước khi bạn chọn, và trang web hoạt động như nhau dù bạn chọn thế nào. Bạn có thể đổi lựa chọn bất cứ lúc nào ở mục Cài đặt cookie cuối mỗi trang: nếu bạn rút lại sự đồng ý, chúng tôi xoá các cookie đó và ngừng tải công cụ tương ứng. Sau 12 tháng, chúng tôi sẽ hỏi lại. |
| /privacy/cookies/ | Questions · Write to hello@sol.pizza. If you applied for a job with us, the applicant privacy notice explains how we handle your application. | — | Câu hỏi · Hãy viết cho chúng tôi qua hello@sol.pizza. Nếu bạn đã ứng tuyển tại Sol, thông báo bảo mật dành cho ứng viên giải thích cách chúng tôi xử lý hồ sơ của bạn. |
| /privacy/cookies/ | page title and description: Cookies — Sol · What sol.pizza keeps in your browser, and how to change your choice. | — | Cookie — Sol · Những gì sol.pizza lưu trong trình duyệt của bạn, và cách thay đổi lựa chọn. |
| share cards | the Vietnamese cards, new (the English ones were the only ones): home · menu · wine · about · visit and booking · jobs | — | Tây Hồ, Hà Nội / Ẩm thực Ý–Mỹ, nấu bằng lửa củi. · Thực đơn · Lò củi, làm tại nhà hàng / Chúng tôi nấu gì. · Danh sách vang · Theo ly và theo chai / Hỏi xem tối nay mở chai nào. · Câu chuyện của chúng tôi · Sol, Tây Hồ / Khép lại một điều, để dựng nên điều mới. · Tây Hồ, Hà Nội / Tìm chúng tôi và đặt bàn. · Tuyển dụng · Tây Hồ, Hà Nội / Cùng xây dựng Sol mới. |
| full build only | the label on a section waiting for content: Content needed; the components page (`/styleguide/`) | — | Cần nội dung; (its example lines, never on sol.pizza) |

Questions for Linh:

1. **Tabs.** “Ghé thăm” for Visit (as the Booking page’s old eyebrow) and “Tiệc riêng” for Private dining: right, or would “Phòng riêng” read better?
2. **Cookie.** The banner keeps the word “cookie”, as most Vietnamese sites do. Fine?

## The kitchen: dough calculator and dough log, 6 Oct 2026

New pages for the kitchen, behind the kitchen password and out of search: the dough calculator (`/dough/`), the dough log (`/dough/log/`) and the sign-in page (`/dough/login/`). Every line is new. Numbers follow the language: 6,301 g and 2.8 in English, 6.301 g and 2,8 in Vietnamese; the log’s day headings are written by the browser (“Thứ Ba, 6 tháng 10, 2026”). Poolish and biga stay as written.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /dough/ | eyebrow on the kitchen pages: Kitchen | — | Bếp |
| /dough/ | heading and page title: Dough calculator; Dough calculator — Sol | — | Tính bột pizza; Tính bột pizza — Sol |
| /dough/ | lead: Set the number of balls and their weight, and the weights for the mix follow. | — | Nhập số viên bột và trọng lượng mỗi viên, lượng nguyên liệu cần trộn sẽ tự tính. |
| /dough/ | meta description: The dough calculator for Sol’s kitchen. | — | Công cụ tính bột pizza cho bếp của Sol. |
| /dough/ | kitchen menu: Calculator · Dough log · Sign out | — | Tính bột · Nhật ký bột · Đăng xuất |
| /dough/ | without JavaScript: The calculator needs JavaScript. Turn it on in the browser’s settings. | — | Công cụ này cần JavaScript. Hãy bật JavaScript trong cài đặt trình duyệt. |
| /dough/ | The batch · Dough balls · Each ball · Waste | — | Mẻ bột · Số viên bột · Mỗi viên · Hao hụt |
| /dough/ | Waste: extra dough for what stays in the mixer bowl and on the bench. | — | Hao hụt: phần bột làm thêm cho lượng dính lại trong cối trộn và trên bàn. |
| /dough/ | The formula · Hydration · Salt · Fresh yeast · Oil · Sugar | — | Công thức · Tỉ lệ nước · Muối · Men tươi · Dầu · Đường |
| /dough/ | Baker’s percentages: each ingredient as a percentage of all the flour’s weight. | — | Tỉ lệ theo bột mì (baker’s percentage): mỗi nguyên liệu tính bằng phần trăm so với tổng trọng lượng bột mì. |
| /dough/ | The flour · Pizza flour · Whole wheat · Rye | — | Bột mì · Bột pizza · Nguyên cám · Lúa mạch đen |
| /dough/ | Pizza flour is the rest. A preferment is made with pizza flour; whole wheat and rye go in at the final mix. | — | Bột pizza là phần còn lại. Bột ủ làm bằng bột pizza; bột nguyên cám và lúa mạch đen cho vào ở lần trộn chính. |
| /dough/ | Preferment: None · Poolish · Biga | — | Bột ủ trước: Không · Poolish · Biga |
| /dough/ | Share of the flour · Its hydration · Its yeast | — | Phần bột mì · Tỉ lệ nước · Men tươi |
| /dough/ | Share of the flour: how much of all the flour goes into the preferment. Its fresh yeast is a percentage of its own flour. The salt and the rest go in at the final mix. | — | Phần bột mì: bao nhiêu phần trăm tổng lượng bột mì dùng cho bột ủ. Men tươi của bột ủ tính theo phần trăm bột mì của chính nó. Muối và phần còn lại cho vào ở lần trộn chính. |
| /dough/ | The kitchen · Temperature · Air humidity | — | Bếp · Nhiệt độ · Độ ẩm không khí |
| /dough/ | Measure them when you mix. Both go in the log, and the temperature works out the water. | — | Đo khi bắt đầu trộn. Cả hai được ghi vào nhật ký, và nhiệt độ bếp dùng để tính nhiệt độ nước. |
| /dough/ | Water temperature | — | Nhiệt độ nước |
| /dough/ | Measure the flour and your water too, and this works out how warm the water should be, and how much ice, for the dough you want. | — | Đo thêm nhiệt độ bột mì và nước, công cụ sẽ tính nước cần ấm hay lạnh bao nhiêu, và cần bao nhiêu đá, để bột đạt nhiệt độ mong muốn. |
| /dough/ | Dough to aim for · Flour · Preferment · Mixer friction · Your water | — | Bột cần đạt · Bột mì · Bột ủ · Nhiệt từ máy trộn · Nước của bạn |
| /dough/ | Mixer friction: how much the mixer warms the dough. To measure it, after a mix: 3 × the dough’s temperature, minus the flour, the kitchen and the water (with a preferment, 4 × and minus the preferment too). | — | Nhiệt từ máy trộn: máy trộn làm bột ấm thêm bao nhiêu độ. Cách đo, sau một mẻ trộn: 3 × nhiệt độ bột, trừ nhiệt độ bột mì, bếp và nước (nếu có bột ủ: 4 × và trừ thêm nhiệt độ bột ủ). |
| /dough/ | Your water: as it comes, from the tap or the fridge, before any ice. | — | Nước của bạn: nhiệt độ nước đang có, từ vòi hoặc tủ lạnh, trước khi cho đá. |
| /dough/ | results: Weigh out · 60 × 260 g · 15.9 kg of dough, with 2% for waste | — | Cân nguyên liệu · 60 × 260 g · 15,9 kg bột, đã gồm 2% hao hụt |
| /dough/ | results: Poolish · mix first · Final mix · All the poolish | — | Poolish · trộn trước · Trộn chính · Toàn bộ poolish |
| /dough/ | results: Pizza flour · Whole wheat flour · Rye flour · Water · Salt · Fresh yeast · Oil · Sugar · Total | — | Bột pizza · Bột mì nguyên cám · Bột lúa mạch đen · Nước · Muối · Men tươi · Dầu · Đường · Tổng |
| /dough/ | results: 2,785 g water + 520 g ice · 3,314 g water at 30 °C | — | 2.785 g nước + 520 g đá · 3.314 g nước ở 30 °C |
| /dough/ | results: For dough at 24 °C the water works out at 11 °C; yours is 28 °C. | — | Để bột đạt 24 °C, nước cần ở 11 °C; nước của bạn đang ở 28 °C. |
| /dough/ | results: Measure the kitchen’s temperature to work out the water. | — | Hãy đo nhiệt độ bếp để tính nhiệt độ nước. |
| /dough/ | Check the marked boxes. | — | Kiểm tra lại các ô được đánh dấu. |
| /dough/ | Whole wheat and rye come to more than all the flour. | — | Bột nguyên cám và bột lúa mạch đen đang nhiều hơn tổng lượng bột mì. |
| /dough/ | The preferment needs more pizza flour than the blend has. Lower its share of the flour, or the whole wheat and rye. | — | Bột ủ cần nhiều bột pizza hơn lượng có trong hỗn hợp. Hãy giảm phần bột mì của bột ủ, hoặc giảm bột nguyên cám và lúa mạch đen. |
| /dough/ | The preferment holds more water than the whole dough. Lower its hydration or its share of the flour. | — | Bột ủ đang chứa nhiều nước hơn cả khối bột. Hãy giảm tỉ lệ nước hoặc phần bột mì của bột ủ. |
| /dough/ | Ice alone can’t cool it that far: chill the flour first, or aim a degree or two warmer. | — | Chỉ dùng đá thì không đủ lạnh: hãy làm lạnh bột mì trước, hoặc chọn nhiệt độ bột cao hơn một, hai độ. |
| /dough/ | Water above 40 °C can harm the yeast: use it cooler and let the dough warm up after mixing. | — | Nước trên 40 °C có thể làm hỏng men: hãy dùng nước nguội hơn và để bột ấm lên sau khi trộn. |
| /dough/ | All the water is in the preferment, so there’s none to set at the final mix. | — | Toàn bộ nước đã nằm trong bột ủ, nên không có nước để điều chỉnh ở lần trộn chính. |
| /dough/ | buttons: Share this batch · Link copied · Back to the house spec · Log this batch | — | Chia sẻ mẻ bột này · Đã sao chép liên kết · Về công thức chuẩn · Ghi nhật ký mẻ này |
| /dough/ | The page opens on the house spec. Share sends the batch as it is now, as a link. | — | Trang luôn mở với công thức chuẩn của bếp. Nút Chia sẻ gửi mẻ bột hiện tại dưới dạng liên kết. |
| /dough/ | Log this batch · Once it’s mixed. The batch, the flour, the kitchen and the weights above go in with it. | — | Ghi nhật ký mẻ này · Sau khi trộn xong. Mẻ bột, bột mì, thông số bếp và lượng nguyên liệu ở trên sẽ được ghi cùng. |
| /dough/ | Day · Mixed by · Dough after mixing · Notes · button: Log this batch | — | Ngày · Người trộn · Bột sau khi trộn · Ghi chú · Ghi vào nhật ký |
| /dough/ | Measure the kitchen first: its temperature and air humidity go in the log. | — | Hãy đo bếp trước: nhiệt độ và độ ẩm không khí sẽ được ghi vào nhật ký. |
| /dough/ | Add the day and who mixed it. · Fix what’s marked above first. | — | Hãy ghi ngày và người trộn. · Hãy sửa các mục được đánh dấu ở trên trước. |
| /dough/ | Saving… · Logged. See the dough log | — | Đang lưu… · Đã ghi. Xem nhật ký bột |
| /dough/ | Couldn’t save it. Check the connection and try again. | — | Chưa lưu được. Hãy kiểm tra kết nối và thử lại. |
| /dough/ | You’ve been signed out. Sign in in a new tab, then log it again here. | — | Bạn đã bị đăng xuất. Hãy đăng nhập ở một thẻ mới, rồi ghi lại ở đây. |
| /dough/ | The log isn’t set up on this copy of the site. | — | Nhật ký chưa được thiết lập trên bản này của trang. |
| /dough/log/ | heading and page title: Dough log; Dough log — Sol | — | Nhật ký bột; Nhật ký bột — Sol |
| /dough/log/ | lead: Every batch logged from the calculator, newest first. | — | Mọi mẻ bột đã ghi từ công cụ tính bột, mới nhất ở trên. |
| /dough/log/ | meta description: Every batch of dough logged in Sol’s kitchen. | — | Nhật ký các mẻ bột của bếp Sol. |
| /dough/log/ | Download it as a spreadsheet (CSV) | — | Tải về dạng bảng tính (CSV) |
| /dough/log/ | Loading… · Nothing logged yet. Log a batch from the calculator. | — | Đang tải… · Chưa có gì trong nhật ký. Hãy ghi một mẻ từ công cụ tính bột. |
| /dough/log/ | Couldn’t load the log. Check the connection and reload the page. · Couldn’t delete it. Check the connection and try again. | — | Không tải được nhật ký. Hãy kiểm tra kết nối và tải lại trang. · Chưa xoá được. Hãy kiểm tra kết nối và thử lại. |
| /dough/log/ | You’ve been signed out. Sign in again. | — | Bạn đã bị đăng xuất. Đăng nhập lại. |
| /dough/log/ | each batch: Test cook, logged at 12:28 | — | Test cook, ghi lúc 12:28 |
| /dough/log/ | each batch: Flour · Formula · Preferment · Kitchen · Water · Dough after mixing · Weighed out · Notes | — | Bột mì · Công thức · Bột ủ trước · Bếp · Nước · Bột sau khi trộn · Đã cân · Ghi chú |
| /dough/log/ | each batch: 85% pizza flour · 10% whole wheat · 5% rye | — | 85% bột pizza · 10% nguyên cám · 5% lúa mạch đen |
| /dough/log/ | each batch: Hydration 65% · salt 2.8% · fresh yeast 0.6% · oil · sugar | — | Nước 65% · muối 2,8% · men tươi 0,6% · dầu · đường |
| /dough/log/ | each batch: Poolish: 30% of the flour, 100% hydration, 0.3% fresh yeast | — | Poolish: 30% bột mì, 100% nước, 0,3% men tươi |
| /dough/log/ | each batch: 29 °C · air humidity 78% · 11 °C, with 520 g ice · 24.5 °C (aiming for 24 °C) | — | 29 °C · độ ẩm không khí 78% · 11 °C, có 520 g đá · 24,5 °C (mục tiêu 24 °C) |
| /dough/log/ | each batch: Delete · Delete this batch from the log? This can’t be undone. · Show older batches | — | Xoá · Xoá mẻ này khỏi nhật ký? Không thể hoàn tác. · Xem các mẻ cũ hơn |
| /dough/login/ | heading: Sign in; page title: Sign in — Sol kitchen | — | Đăng nhập; Đăng nhập — Bếp Sol |
| /dough/login/ | The dough calculator and the dough log are for Sol’s kitchen. Ask the Sous Chef for the password. | — | Công cụ tính bột và nhật ký bột dành cho bếp của Sol. Hãy hỏi Bếp phó để biết mật khẩu. |
| /dough/login/ | meta description: Sign in to Sol’s kitchen tools. | — | Đăng nhập vào công cụ của bếp Sol. |
| /dough/login/ | Kitchen password · button: Sign in | — | Mật khẩu bếp · Đăng nhập |
| /dough/login/ | That isn’t the password. Try again. | — | Mật khẩu chưa đúng. Hãy thử lại. |
| /dough/login/ | Too many tries. Wait 15 minutes, then try again. | — | Bạn đã thử quá nhiều lần. Hãy đợi 15 phút rồi thử lại. |
| /dough/login/ | Signing in isn’t set up on this copy of the site. | — | Chức năng đăng nhập chưa được thiết lập trên bản này của trang. |
| /dough/login/ | You stay signed in on this phone for 30 days. | — | Bạn sẽ được giữ đăng nhập trên điện thoại này trong 30 ngày. |
| all three | for screen readers, after each box’s label: grams · percent · degrees Celsius | — | gam · phần trăm · độ C |

To check with the kitchen: the words the team actually uses for whole wheat (“nguyên cám”), rye (“lúa mạch đen”), hydration (“tỉ lệ nước”), preferment (“bột ủ trước”), waste (“hao hụt”) and mixer friction (“nhiệt từ máy trộn”), and whether “Bột pizza” is what they call the pizza flour.
## Whole site public again, 6 Oct 2026

The hiring round has closed, and sol.pizza shows every page again: About, Menu (Food, Wine, Bar) and Booking are back, with their Vietnamese as before 27 September (as on the full-site preview). No Vietnamese text is new or changed. The 27 Sep changes below are undone: the header tabs are “Giới thiệu · Thực đơn · Đặt bàn” again (no “Tuyển dụng” tab; it stays in the footer’s “Thêm” column), the home buttons are “Đặt bàn” and “Xem thực đơn”, and the 404 buttons “Thực đơn” and “Đặt bàn”, so “Trang chủ” no longer shows.

## Home tagline, 28 Sep 2026

The hand-written line under the home page heading changed (both the public site and the full site).

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| / | sunshine, after dark (was “with the oven we always wanted”) | cùng chiếc lò chúng tôi luôn mong muốn | ánh nắng, sau hoàng hôn |

## Public site: home page and jobs, 27 Sep 2026

Until the rest of the site is ready, sol.pizza shows the home page and the jobs section only (`/jobs/`, the role pages, `/privacy/`). About, Menu and Booking are unchanged and stay on the full-site preview (https://full-site-sol-pizza.polarized-jar.workers.dev), which still shows every page and line as before. On sol.pizza, these lines are new or in a new place. Only “Trang chủ” is new text; the others are already on the site.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page | header tab: Work with us (the only tab; also the only link in the mobile menu) | — (the tabs were Giới thiệu · Thực đơn · Đặt bàn) | Tuyển dụng (as in the footer) |
| / | red button: See open roles (replaces “Book a table”) | Đặt bàn | Xem vị trí tuyển dụng (as on /about/ and the role pages) |
| / | outline button: @solhanoi on Instagram (replaces “See the menu”) | Xem thực đơn | @solhanoi trên Instagram (as in the footer) |
| /404 | red button: Home (replaces “Menu”) | Thực đơn | Trang chủ |
| /404 | outline button: See open roles (replaces “Booking”) | Đặt bàn | Xem vị trí tuyển dụng |

Not on sol.pizza for now (still on the full-site preview, unchanged): the header tabs “Giới thiệu”, “Thực đơn”, “Đặt bàn” and the Food / Wine / Bar tabs under Thực đơn; the same three links in the footer’s “Thêm” column, which now lists “Tuyển dụng” and “Bảo mật”; the home buttons “Đặt bàn” and “Xem thực đơn”; the 404 buttons “Thực đơn” and “Đặt bàn”.

## Jobs: the opening team, 24 Sep 2026

The six opening-team roles now have a card each on `/jobs/` and a page each at `/jobs/<slug>/` (`host`, `server`, `bartender`, `pizzaiolo`, `line-cook`, `kitchen-porter`), in both languages.

Not listed line by line, because they are the approved text from the hiring brief: the Vietnamese job descriptions on the six pages (`build/jobs/<slug>.md`), the card lines and apply questions (`build/jobs-data.json`), and the labels the brief gave. Those labels are “Bộ phận phục vụ”, “Bếp”, “+ phí phục vụ & tip ước tính 2.000.000 – 4.000.000 VNĐ/tháng”, “Số lượng: 2”, “Hạn nộp: Chủ nhật 04/10 · Bắt đầu: thứ Hai 12/10”, “Xem mô tả công việc”, “Ứng tuyển”, the closed note “Đợt tuyển dụng này đã đóng vào Chủ nhật 04/10/2026. Cảm ơn tất cả các bạn đã ứng tuyển.”, and the Apply email (“Họ tên: / Số điện thoại / Zalo: / … / Câu trả lời của bạn: / (Vui lòng đính kèm CV.)”). New and changed lines that aren’t from the brief:

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | benefit: A share of the 5% service charge and the tip pool for floor and kitchen roles, paid quarterly, starting once we open. [was “A share of the 5% service charge and the tip pool, paid quarterly, for floor and kitchen roles.”] | Một phần trong 5% phí phục vụ và quỹ tip của nhà hàng, trả hàng quý, cho các vị trí phục vụ và bếp. | Một phần trong 5% phí phục vụ và quỹ tip cho các vị trí phục vụ và bếp, trả hàng quý, bắt đầu khi nhà hàng mở cửa. |
| /jobs/ | card: Base salary 9,000,000–10,000,000 VND gross a month | — | Lương cơ bản 9.000.000 – 10.000.000 VNĐ gross/tháng |
| /jobs/ | card: the Vietnamese title under the English one (English view only), e.g. Lễ tân nhà hàng | — | the role’s Vietnamese title without “(Host)” and the like |
| /jobs/ | card links, for screen readers only: Read the role: Host · Apply: Host | — | Xem mô tả công việc: Lễ tân nhà hàng (Host) · Ứng tuyển: Lễ tân nhà hàng (Host) (the role’s Vietnamese title after the colon) |
| role pages | fact: Service charge & tips · Est. 2,000,000 – 4,000,000 VND per month, starting once we open | — | Phí phục vụ & tip · Ước tính 2.000.000 – 4.000.000 VNĐ/tháng, bắt đầu khi nhà hàng mở cửa |
| role pages | fact: Typical monthly total · 11,000,000 – 14,000,000 VND | — | Tổng thu nhập hằng tháng (ước tính) · 11.000.000 – 14.000.000 VNĐ |
| role pages | Read the full job description (the fold) | — | Xem toàn bộ mô tả công việc |
| role pages | See open roles (button at the end) | — | Xem vị trí tuyển dụng (as on /about/) |
| role pages | page title: Pizzaiolo — Sol, Tây Hồ | — | Đầu bếp Pizza (Pizzaiolo) — Sol, Tây Hồ (the role’s Vietnamese title) |
| role pages | meta description: Pizzaiolo at Sol, Tây Hồ, Hanoi. Base salary 11,000,000–14,000,000 VND a month, plus service charge and tips, est. 2,000,000–4,000,000 VND a month. Applications close Sunday 4 October 2026. | — | Tuyển Đầu bếp Pizza (Pizzaiolo) tại Sol, Tây Hồ, Hà Nội. Lương cơ bản 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 04/10/2026. |
| role pages | share card (Vietnamese only, the brief’s pattern) | — | Tuyển Pizzaiolo — Sol, Tây Hồ · Lương cơ bản 11–14 triệu + phí phục vụ ước tính 2–4 triệu/tháng. Hạn nộp 04/10/2026. |

No longer on the site:

- /jobs/: the Host card (“Khu phục vụ · Toàn thời gian”, “Lễ tân (Host)”, its description, its pay line and “Ứng tuyển: gửi email tới jobs@sol.pizza, tiêu đề ghi “Host””), now the Host card and page above. The page’s meta description, unchanged, still says “Chúng tôi đang tuyển Lễ tân (Host) và đội ngũ khai trương…”.
- /jobs/: the “Opening team” card (“Phục vụ và bếp”, “Đội ngũ khai trương” and its description, which listed baristas).
- /jobs/: the benefit “Được tài trợ chứng chỉ WSET Level 3 hoặc Certified Sommelier sau 12 tháng, cho đội phục vụ.” None of the six job descriptions offers it.

## Website feedback, 24 Sep 2026: tabs and the booking box

Story and Visit are now the About and Booking tabs (`/about/`, `/booking/`). Their lines in the /story/ and /visit/ tables below moved with them unchanged, and so did the home page's “What Sol is”, three boxes and pull quote (now on `/about/`). The old page titles and the lines listed under “No longer on the site” are gone. New lines:

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page | tab: About | — (was “Story / Câu chuyện”) | Giới thiệu |
| every page | tab: Booking | — (was “Visit / Ghé thăm”) | Đặt bàn |
| /about/ | page title: About — Sol, Tây Hồ | Câu chuyện của chúng tôi — Sol, Tây Hồ (the /story/ title, for “Our story — Sol, Tây Hồ”) | Giới thiệu — Sol, Tây Hồ |
| /booking/ | page title: Booking — Sol, Tây Hồ | Ghé thăm và đặt bàn — Sol, Tây Hồ (for “Visit and book — Sol, Tây Hồ”) | Đặt bàn — Sol, Tây Hồ |
| /404 | button: Booking | Ghé thăm (for “Visit”) | Đặt bàn |
| /booking/ | Phone (booking box; replaces the “Email us” and “Call us” buttons) | Gửi email, Gọi điện (the buttons) | Điện thoại |
| /booking/ | Email (booking box) | — | Email |
| /booking/ | Instagram (booking box: @solhanoi; added 26 Sep) | — | Instagram (unchanged) |

No longer on the site (the lines stay in the tables below for the record):

- Home: “Read our story”, the menu preview (“Small plates to share…”, the three sample dishes, the Sangiovese line, “See all food / wine / bar”) and the “Find us in Tây Hồ” band with its hours line. The tabs now lead to those pages.
- /visit/: the “Call us” / “Gọi điện” and “Email us” / “Gửi email” buttons in the booking box (replaced by the Phone and Email lines above).
- The header “Story / Câu chuyện” and “Visit / Ghé thăm” links and the header “Book a table” button (replaced by the tabs).

## Every page

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| every page | screen-reader label: Language | — | Ngôn ngữ |
| every page | screen-reader label: Sol, home | — | Sol, trang chủ |
| every page | screen-reader label: Open navigation | — | Mở menu điều hướng |
| every page | screen-reader label: Main | — | Điều hướng chính |
| every page | screen-reader label: Menu sections | — | Các mục thực đơn |
| every page | screen-reader label: Navigation | — | Điều hướng |
| every page | screen-reader label: Close navigation | — | Đóng menu điều hướng |
| every page | Skip to content | — | Chuyển đến nội dung chính |
| every page | Food | — | Món ăn |
| every page | Pizza, pasta and small plates | — | Pizza, mì Ý và món khai vị |
| every page | 30 wines, 26 by the glass | — | 30 loại vang, 26 loại theo ly |
| every page | Cocktails, beer and sake | — | Cocktail, bia và sake |
| every page | Tuesday to Sunday | Thứ Ba – Chủ Nhật | Thứ Ba đến Chủ Nhật |
| every page | Closed Mondays | — | Nghỉ thứ Hai |
| every page | @solhanoi on Instagram | — | @solhanoi trên Instagram |

## Menu pages

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| menu pages | Tell your server about any allergy before you order. Our kitchen handles wheat, dairy, egg, nuts, shellfish and fish, so we can’t promise any dish is free of them. | Vui lòng báo nhân viên trước khi gọi món. Bếp của chúng tôi sử dụng lúa mì, sữa, trứng, các loại hạt, động vật có vỏ và cá, nên chúng tôi không thể cam kết món ăn hoàn toàn không chứa các thành phần này. | Nếu bạn bị dị ứng với bất kỳ thực phẩm nào, vui lòng báo nhân viên trước khi gọi món. Bếp của chúng tôi sử dụng lúa mì, sữa, trứng, các loại hạt, động vật có vỏ và cá, nên chúng tôi không thể cam kết món ăn hoàn toàn không chứa các thành phần này. |
| menu pages | Photos are welcome — just turn off the flash. | Vui lòng tắt đèn flash trong phòng ăn. | Cứ thoải mái chụp ảnh — chỉ cần tắt đèn flash. |
| menu pages | Children are very welcome. Please keep them at the table — there’s a live fire in the room. | Không chấp nhận trẻ em quấy phá. (for “Misbehaved children will not be tolerated.”) | Trẻ em luôn được chào đón. Vui lòng để các bé ngồi tại bàn — lò củi trong phòng luôn đỏ lửa. |

## /

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| / | page title: Sol — Italian-American restaurant in Tây Hồ, Hanoi | Sol — Ẩm thực Ý–Mỹ tại Tây Hồ, Hà Nội | Sol — Nhà hàng Ý–Mỹ tại Tây Hồ, Hà Nội |
| / | meta description: Wood-fired pizza, pasta made in-house and 26 wines by the glass. Sol opens soon at No 7, Lane 88 Quang An, Tây Hồ, Hanoi. | Sol là nhà hàng Ý–Mỹ sắp khai trương tại Tây Hồ, Hà Nội. (in the source, never shown) | Pizza lò củi, mì Ý làm tại nhà hàng và 26 loại vang theo ly. Sol sắp khai trương tại số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. |
| / | with the oven we always wanted | — | cùng chiếc lò chúng tôi luôn mong muốn |
| / | Sol Pizza closed last year. Sol opens on the same stretch of Tây Hồ with more room: a bigger kitchen, a proper bar and a Pavesi wood-fired oven built in Italy. | Sol Pizza đã đóng cửa năm ngoái. Sắp tới, ngay trên con phố ấy ở Tây Hồ, chúng tôi mở lại với nhiều không gian hơn — một căn bếp đúng nghĩa, một quầy bar đúng nghĩa, và chiếc lò chúng tôi luôn mong muốn. | Sol Pizza đã đóng cửa năm ngoái. Sol sẽ mở lại ngay trên con phố ấy ở Tây Hồ, với nhiều không gian hơn: căn bếp rộng hơn, một quầy bar đúng nghĩa và chiếc lò củi Pavesi chế tác tại Ý. |
| / | Lane 88 Quang An, Tây Hồ | Tây Hồ, Hà Nội | Ngõ 88 Quảng An, Tây Hồ |
| / | A neighbourhood restaurant built around pizza. | Một nhà hàng của khu phố, nghiêm túc với món ăn. | Một nhà hàng của khu phố, lấy pizza làm trung tâm. |
| / | Italian-American food began with immigrants: Italian technique, American appetite and whatever the market had that morning. Ours has Đà Lạt spinach and Phú Quốc pepper in it, and imported flour, cheese and tomatoes we won’t compromise on. | Ẩm thực Ý–Mỹ là món ăn của người nhập cư: kỹ thuật Ý, khẩu vị Mỹ, và bất cứ thứ gì chợ địa phương có vào sáng hôm đó. Ở Hà Nội, điều đó nghĩa là rau thơm Việt, hải sản Việt, cùng bột mì, phô mai và cà chua hộp nhập khẩu mà chúng tôi không thỏa hiệp. | Ẩm thực Ý–Mỹ bắt đầu từ những người nhập cư: kỹ thuật Ý, khẩu vị Mỹ và bất cứ thứ gì chợ có vào sáng hôm đó. Món của chúng tôi có rau chân vịt Đà Lạt, tiêu Phú Quốc, cùng bột mì, phô mai và cà chua nhập khẩu — những nguyên liệu chúng tôi không bao giờ thỏa hiệp về chất lượng. |
| / | We’re still building: the oven is in and the team is coming together. Underneath it all is one rule — food quality is non-negotiable. | Chúng tôi vẫn đang hoàn thiện. Lò đã về, bản vẽ đã xong, và đội ngũ đang dần đầy đủ. Mọi thông tin được đánh dấu vàng trên trang này vẫn đang được xác nhận. | Chúng tôi vẫn đang hoàn thiện: lò đã về và đội ngũ đang dần đầy đủ. Nền tảng của tất cả là một nguyên tắc — chất lượng món ăn là điều không thể thỏa hiệp. |
| / | Read our story | Đọc câu chuyện → | Đọc câu chuyện của chúng tôi |
| / | A Pavesi wood-fired oven, built in Italy and shipped to Tây Hồ. Slow-fermented dough, baked fast over real fire. | Lò củi Pavesi, chế tác tại Ý và đưa về Tây Hồ. Bột ủ chậm, rồi ba mươi giây trong lửa thật. | Lò củi Pavesi, chế tác tại Ý và đưa về Tây Hồ. Bột ủ chậm, nướng nhanh trên lửa thật. |
| / | We’d rather cook a short menu well than a long one adequately. | Chúng tôi thà làm mười hai món thật tử tế còn hơn bốn mươi món tàm tạm. | Chúng tôi thà nấu ít món cho thật ngon, còn hơn nhiều món mà tàm tạm. |
| / | Small plates to share, pizza from the wood oven, pasta made in-house, a bar that knows what it’s doing and 26 wines by the glass. | Khai vị để chia sẻ, vài loại pizza, mì tươi làm tại chỗ, hai ba món chính nướng lửa, và tráng miệng. Quầy bar xoay quanh amaro, vermouth và rượu vang Ý. | Món khai vị để chia sẻ, pizza từ lò củi, mì Ý làm tại nhà hàng, một quầy bar biết mình đang làm gì và 26 loại vang theo ly. |
| / | Calabrian chilli, caciocavallo, basil | — | Ớt Calabria, caciocavallo, húng quế |
| / | Ricotta, caramelised onions, parsley | — | Ricotta, hành tây caramel, mùi tây |
| / | Guanciale, tomatoes, pecorino | — | Guanciale, cà chua, pecorino |
| / | See all food | — | Xem tất cả món ăn |
| / | Sangiovese · La Castellina · Tuscany | — | Sangiovese · La Castellina · Toscana |
| / | See all wine | — | Xem tất cả các loại vang |
| / | See all bar | — | Xem tất cả đồ uống |
| / | Find us in Tây Hồ | Tây Hồ, Hà Nội (for “Tây Hồ, Hanoi”) | Tìm chúng tôi ở Tây Hồ |
| / | Tuesday to Sunday, 5pm–11pm. Closed Mondays. | Thứ Ba – Chủ Nhật, 17:00 – 23:00 | Thứ Ba đến Chủ Nhật, 17:00 – 23:00. Nghỉ thứ Hai. |

## /menu/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /menu/ | page title: Menu — Sol, Tây Hồ | Thực đơn — Sol, Tây Hồ, Hà Nội | Thực đơn — Sol, Tây Hồ |
| /menu/ | meta description: Pizza from the Pavesi wood oven, pasta made in-house and small plates to start. | Pizza lò củi, mì Ý tươi, món khai vị và quầy bar đầy đủ. Sol, Tây Hồ, Hà Nội. (in the source, never shown) | Pizza từ lò củi Pavesi, mì Ý làm tại nhà hàng và món khai vị để mở đầu. |
| /menu/ | Pizza from the wood oven, pasta made in-house and small plates to start. | Pizza lò củi, mì Ý làm tại nhà hàng, món khai vị để mở đầu, và một quầy bar biết mình đang làm gì. | Pizza từ lò củi, mì Ý làm tại nhà hàng và món khai vị để mở đầu. |
| /menu/ | These are the dishes we cooked at Sol Pizza, and they’re where Sol starts. Expect changes as the new kitchen settles in, and prices here once they’re set. | Đây là thực đơn chúng tôi từng nấu tại Sol Pizza, và là điểm khởi đầu của Sol Hanoi. Các món sẽ còn thay đổi khi căn bếp ổn định và theo mùa của chợ; giá sẽ được đăng khi đã chốt. | Đây là những món chúng tôi từng nấu tại Sol Pizza, và là điểm khởi đầu của Sol. Các món sẽ còn thay đổi khi căn bếp mới đi vào nếp, và giá sẽ được đăng ở đây khi đã chốt. |
| /menu/ | To start, while the oven catches up. | Để mở đầu, trong lúc chờ lò nóng. | Để mở đầu, trong lúc chờ pizza ra lò. |
| /menu/ | Made in-house. | Chỉ phục vụ buổi tối. (for “Dinner only.”) | Làm tại nhà hàng. |

## /menu/wine/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /menu/wine/ | page title: Wine list — Sol, Tây Hồ | Danh sách vang — Sol, Tây Hồ, Hà Nội | Danh sách vang — Sol, Tây Hồ |
| /menu/wine/ | meta description: Thirty wines, twenty-six of them by the glass, from Burgundy and Tuscany to Moldova and the Czech Republic. Wine night every Thursday. | Khoảng bốn mươi chai vang từ Ý, Pháp, Tây Ban Nha và xa hơn, phần lớn phục vụ theo ly. Sol, Tây Hồ, Hà Nội. (in the source, never shown) | Ba mươi loại vang, hai mươi sáu loại có theo ly, từ Bourgogne và Toscana đến Moldova và Cộng hòa Séc. Đêm vang vào thứ Năm hằng tuần. |
| /menu/wine/ | Thirty wines, from Burgundy and Tuscany to Moldova and the Czech Republic. Twenty-six of them are open by the glass. | Khoảng bốn mươi chai từ Ý, Pháp, Tây Ban Nha, Đức và xa hơn nữa, phần lớn được phục vụ theo ly. | Ba mươi loại vang, từ Bourgogne và Toscana đến Moldova và Cộng hòa Séc. Hai mươi sáu loại trong số đó có phục vụ theo ly. |
| /menu/wine/ | open by the glass and the bottle | Phục vụ theo ly, ngoài cách bán theo chai. | có theo ly và theo chai |
| /menu/wine/ | This is the Sol Pizza list while the new one is being built. Vintages change and bottles run out, so ask what’s open tonight. | Đây là danh sách như tại Sol Pizza. Niên vụ thay đổi, chai hết hàng, và danh sách của Sol Hanoi vẫn đang được xây dựng — hãy hỏi tối nay có gì. | Đây là danh sách của Sol Pizza trong lúc danh sách mới đang được xây dựng. Niên vụ thay đổi, chai có thể hết, nên hãy hỏi xem tối nay có những chai nào đang mở. |
| /menu/wine/ | 3 wines, 2 by the glass | — | 3 loại vang, 2 loại theo ly |
| /menu/wine/ | glass · house · natural | Theo ly · Vang quán · Tự nhiên (as separate tags) | theo ly · vang quán · tự nhiên |
| /menu/wine/ | glass · house | Theo ly · Vang quán (as separate tags) | theo ly · vang quán |
| /menu/wine/ | 10 wines, 9 by the glass | — | 10 loại vang, 9 loại theo ly |
| /menu/wine/ | 16 wines, 15 by the glass | — | 16 loại vang, 15 loại theo ly |
| /menu/wine/ | glass · natural | Theo ly · Tự nhiên (as separate tags) | theo ly · tự nhiên |
| /menu/wine/ | 1 wine | — | 1 loại vang |
| /menu/wine/ | Wine night | Đêm vang thứ Năm hằng tuần — giảm 50% mọi loại vang theo ly. (one sentence) | Đêm vang |
| /menu/wine/ | every Thursday | Đêm vang thứ Năm hằng tuần — giảm 50% mọi loại vang theo ly. (one sentence) | thứ Năm hằng tuần |
| /menu/wine/ | 50% off every wine by the glass. | Đêm vang thứ Năm hằng tuần — giảm 50% mọi loại vang theo ly. (one sentence) | Giảm 50% mọi loại vang theo ly. |
| /menu/wine/ | Can’t see what you like? | Không có trong danh sách? (for “Not on the list?”) | Chưa thấy chai bạn thích? |

## /menu/bar/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /menu/bar/ | page title: Bar — Sol, Tây Hồ | — | Quầy bar — Sol, Tây Hồ |
| /menu/bar/ | meta description: Cocktails, Bia Craft on draft, sake and soft drinks. Happy hour 5–7pm, Tuesday to Sunday. | — | Cocktail, bia tươi Bia Craft, sake và đồ uống không cồn. Happy hour 17:00 – 19:00, từ thứ Ba đến Chủ Nhật. |
| /menu/bar/ | Cocktails, Bia Craft on draft, sake and everything else. It’s a full bar, so ask for anything. | Cocktail, bia tươi Bia Craft, sake và mọi thứ còn lại. | Cocktail, bia tươi Bia Craft, sake và mọi thứ còn lại. Quầy bar đầy đủ, bạn cứ gọi món mình thích. |
| /menu/bar/ | The ones we pour most. | Quầy bar đầy đủ, bạn cứ gọi món mình thích — đây là những ly chúng tôi pha nhiều nhất. | Những ly chúng tôi pha nhiều nhất. |
| /menu/bar/ | From Bia Craft and friends. | — | Từ Bia Craft và những người bạn. |
| /menu/bar/ | Japanese, cold. | — | Sake Nhật, uống lạnh. |
| /menu/bar/ | Everything else. | — | Và mọi thứ còn lại. |
| /menu/bar/ | 5–7pm | Giảm 50% vang quán, sake và bia tươi, 17:00–19:00 mỗi ngày. | 17:00 – 19:00 |
| /menu/bar/ | Tuesday to Sunday: 50% off house wine, sake and draft beer. | Giảm 50% vang quán, sake và bia tươi, 17:00–19:00 mỗi ngày. | Thứ Ba đến Chủ Nhật: giảm 50% vang quán, sake và bia tươi. |

## /story/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /story/ | page title: Our story — Sol, Tây Hồ | Câu chuyện — Sol, Tây Hồ, Hà Nội | Câu chuyện của chúng tôi — Sol, Tây Hồ |
| /story/ | meta description: We closed Sol Pizza to build Sol: a bigger kitchen, a proper bar and a Pavesi wood-fired oven on Quang An. | Sol Pizza đã đóng cửa năm ngoái. Sol sắp khai trương tại Tây Hồ, Hà Nội. (in the source, never shown) | Chúng tôi đóng cửa Sol Pizza để xây dựng Sol: căn bếp rộng hơn, một quầy bar đúng nghĩa và lò củi Pavesi trên phố Quảng An. |
| /story/ | We closed Sol Pizza to build Sol. | Đóng lại một chương để mở ra chương khác. | Chúng tôi đóng cửa Sol Pizza để xây dựng Sol. |
| /story/ | We ran Sol Pizza until we could see what it wanted to become — and that the room wouldn’t let it. A small kitchen sets a hard ceiling. So does an oven that’s nearly right. | Chúng tôi mở Sol Pizza ở Tây Hồ và vận hành cho đến khi nhìn thấy rõ nó muốn trở thành điều gì — và rằng không gian đó không cho phép. Một căn bếp nhỏ đặt ra giới hạn cứng. Một chiếc lò gần đúng cũng vậy. | Chúng tôi vận hành Sol Pizza cho đến khi nhìn thấy rõ nó muốn trở thành điều gì — và rằng không gian đó không cho phép. Một căn bếp nhỏ đặt ra giới hạn cứng. Một chiếc lò gần đúng cũng vậy. |
| /story/ | Closing was the harder decision, and the right one. | Đóng cửa là quyết định khó khăn hơn, và là quyết định đúng. [Thêm một câu về ý nghĩa của việc đóng cửa với bạn và đội ngũ.] | Đóng cửa là quyết định khó khăn hơn, và là quyết định đúng. |
| /story/ | The building | Toà nhà mới | Tòa nhà |
| /story/ | Sol takes the first two floors of a building on Quang An — under 200 square metres, small enough to run properly and big enough for what the old place couldn’t do. | Sol chiếm hai tầng đầu của một toà nhà ở Tây Hồ — dưới 200 mét vuông, đủ nhỏ để vận hành chỉn chu và đủ lớn để làm những điều nơi cũ không thể. | Sol chiếm hai tầng đầu của một tòa nhà trên phố Quảng An — dưới 200 mét vuông, đủ nhỏ để vận hành chỉn chu và đủ lớn để làm những điều nơi cũ không thể. |
| /story/ | At its centre is a Pavesi wood-fired oven, built in Italy and shipped to Hanoi. The rest of the kitchen is arranged around it. | Trung tâm của tất cả là chiếc lò củi Pavesi, chế tác tại Ý, đưa về đây và lắp đặt trong mùa hè này. Mọi thứ còn lại trong bếp đều được sắp xếp quanh nó. | Trung tâm của tất cả là chiếc lò củi Pavesi, chế tác tại Ý và đưa về Hà Nội. Mọi thứ còn lại trong bếp đều được sắp xếp quanh nó. |
| /story/ | The team | Căn bếp (for “The kitchen”) | Đội ngũ |
| /story/ | Ngọc runs the kitchen. | Ngọc phụ trách bếp. [Vài dòng về Ngọc — học nghề ở đâu, nấu món gì, vì sao là người phù hợp.] | Ngọc phụ trách bếp. |

## /visit/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /visit/ | page title: Visit and book — Sol, Tây Hồ | Ghé thăm & đặt bàn — Sol, Tây Hồ, Hà Nội | Ghé thăm và đặt bàn — Sol, Tây Hồ |
| /visit/ | meta description: No 7, Lane 88 Quang An Street, Tây Hồ, Hanoi. Tuesday to Sunday, 5pm–11pm, from the day we open. Call or email to hold a table. | Địa chỉ, giờ mở cửa và đặt bàn tại Sol, Tây Hồ, Hà Nội. Sắp khai trương. (in the source, never shown) | Số 7, ngõ 88 Quảng An, Tây Hồ, Hà Nội. Thứ Ba đến Chủ Nhật, 17:00 – 23:00, kể từ ngày khai trương. Gọi điện hoặc gửi email để giữ bàn. |
| /visit/ | Sol is on the first two floors of No 7, Lane 88 Quang An. We’re opening soon. | Sol nằm ở hai tầng đầu của một toà nhà tại Tây Hồ. Sắp khai trương. | Sol nằm ở hai tầng đầu của tòa nhà số 7, ngõ 88 Quảng An. Chúng tôi sắp khai trương. |
| /visit/ | Reservations | Đặt bàn | Đặt chỗ |
| /visit/ | Online booking opens closer to the day we open. Until then, call or email us and we’ll hold you a table for opening week. | Đặt bàn trực tuyến sẽ mở gần ngày khai trương. Trong thời gian này, hãy gửi email tới hello@sol.pizza và chúng tôi sẽ giữ bàn cho bạn trong tuần đầu tiên. | Chúng tôi sẽ mở đặt bàn trực tuyến khi gần đến ngày khai trương. Từ nay đến lúc đó, bạn cứ gọi điện hoặc gửi email, chúng tôi sẽ giữ bàn cho bạn trong tuần khai trương. |
| /visit/ | Call us | — | Gọi điện |

## /jobs/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/ | page title: Work with us — Sol, Tây Hồ | Tuyển dụng tại Sol — Tây Hồ, Hà Nội | Tuyển dụng — Sol, Tây Hồ |
| /jobs/ | meta description: We’re hiring a Host and our opening team for the floor and the kitchen. Every application gets a reply. | Sol đang tuyển dụng tại Tây Hồ, Hà Nội trước ngày khai trương: Kế toán nhà hàng và đội ngũ phục vụ, bếp. (in the source, never shown) | Chúng tôi đang tuyển Lễ tân (Host) và đội ngũ khai trương cho khu phục vụ và bếp. Mọi hồ sơ đều được phản hồi. |
| /jobs/ | Front of house · Full time | — | Khu phục vụ · Toàn thời gian |
| /jobs/ | Host | — | Lễ tân (Host) |
| /jobs/ | The first person our guests meet. You’ll welcome them at the door, answer the phone, take online orders and reply to messages. | — | Người đầu tiên khách gặp khi đến Sol. Bạn sẽ đón khách ở cửa, nghe điện thoại, nhận đơn đặt món trực tuyến và trả lời tin nhắn. |
| /jobs/ | 9,000,000–10,000,000 VND gross a month, plus around 2,000,000–4,000,000 VND a month from service charge and tips, paid quarterly. | — | 9.000.000–10.000.000 VND mỗi tháng (lương gross), cộng thêm khoảng 2.000.000–4.000.000 VND mỗi tháng từ phí phục vụ và tiền tip, trả hàng quý. |
| /jobs/ | Apply: email jobs@sol.pizza with “Host” in the subject | — | Ứng tuyển: gửi email tới jobs@sol.pizza, tiêu đề ghi “Host” |
| /jobs/ | Floor and kitchen | — | Phục vụ và bếp |
| /jobs/ | Opening team | Đội ngũ khai trương — phục vụ và bếp (for “Opening team — floor and kitchen”) | Đội ngũ khai trương |
| /jobs/ | September 2026 | Đã tuyển tháng 9 năm 2026 | Tháng 9 năm 2026 |
| /jobs/ | A new home, the same standards. | Một chương mới, cùng một tiêu chuẩn. | Ngôi nhà mới, vẫn những tiêu chuẩn ấy. |
| /jobs/ | Sol is a modern Italian-American restaurant in Tây Hồ, with pizza at its heart, a carefully chosen wine list and a warm, relaxed room. | Đặt tại Tây Hồ, Sol là nhà hàng Mỹ–Ý hiện đại với pizza làm trung tâm, đi cùng danh sách rượu vang được chọn lọc kỹ và không gian ấm áp, thư giãn. | Sol là nhà hàng Ý–Mỹ hiện đại ở Tây Hồ, với pizza làm trung tâm, danh sách vang được chọn lọc kỹ và không gian ấm áp, thư giãn. |
| /jobs/ | This year we start again in a new building, with a refreshed brand and a bigger team — and the belief we started with: food quality is non-negotiable. We’re looking for people who care about good food, real hospitality and doing things properly. | Năm nay Sol bắt đầu một chương mới — một ngôi nhà mới, thương hiệu được làm mới và đội ngũ đang lớn dần — trong khi vẫn tập trung vào điều luôn quan trọng nhất với chúng tôi: món ăn ngon, làm từ nguyên liệu chất lượng cao. / Khi chuẩn bị mở không gian mới, chúng tôi tìm những người quan tâm đến món ăn ngon, lòng hiếu khách chân thành, và làm mọi việc cho tử tế. | Năm nay chúng tôi bắt đầu lại trong một tòa nhà mới, với thương hiệu được làm mới và đội ngũ lớn hơn — cùng niềm tin từ ngày đầu: chất lượng món ăn là điều không thể thỏa hiệp. Chúng tôi tìm những người quan tâm đến món ăn ngon, lòng hiếu khách chân thành và làm mọi việc cho tử tế. |
| /jobs/ | Email your CV to jobs@sol.pizza with the role in the subject line. We read every application within 5 working days and reply to everyone, including the people we can’t take forward. | Gửi CV tới jobs@sol.pizza với tên vị trí ở dòng tiêu đề. Mỗi trang vị trí ghi rõ cần gửi những gì. Chúng tôi xem xét hồ sơ trong 5 ngày làm việc và trả lời mọi ứng viên — kể cả những người chúng tôi không thể tiếp tục. | Gửi CV tới jobs@sol.pizza với tên vị trí ở dòng tiêu đề. Chúng tôi đọc mọi hồ sơ trong vòng 5 ngày làm việc và trả lời tất cả ứng viên, kể cả những bạn chúng tôi chưa thể mời vào vòng tiếp theo. |

## /jobs/restaurant-accountant

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/restaurant-accountant | page title: Restaurant Accountant — Sol, Tây Hồ | — (English only) | Kế toán nhà hàng — Sol, Tây Hồ |
| /jobs/restaurant-accountant | meta description: The Restaurant Accountant role at Sol, Tây Hồ, Hanoi. This role has been filled. | — (English only) | Mô tả công việc kế toán nhà hàng tại Sol, Tây Hồ, Hà Nội. Vị trí này đã tuyển xong. |

## /jobs/sous-chef

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/sous-chef | page title: Sous Chef — Sol, Tây Hồ | — (English only) | Bếp phó — Sol, Tây Hồ |
| /jobs/sous-chef | meta description: The Sous Chef role at Sol, Tây Hồ, Hanoi. This role has been filled. | — (English only) | Mô tả công việc bếp phó tại Sol, Tây Hồ, Hà Nội. Vị trí này đã tuyển xong. |

## /jobs/restaurant-supervisor

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /jobs/restaurant-supervisor | page title: Restaurant Supervisor — Sol, Tây Hồ | — (English only) | Giám sát nhà hàng — Sol, Tây Hồ |
| /jobs/restaurant-supervisor | meta description: The Restaurant Supervisor role at Sol, Tây Hồ, Hanoi. This role has been filled. | — (English only) | Mô tả công việc giám sát nhà hàng tại Sol, Tây Hồ, Hà Nội. Vị trí này đã tuyển xong. |

## Role pages

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| role pages | This role has been filled. Thank you to everyone who applied. | Vị trí này đã tuyển xong vào tháng 9 năm 2026. Mô tả được giữ lại để tham khảo. | Vị trí này đã tuyển xong. Cảm ơn tất cả các bạn đã ứng tuyển. |
| role pages | (Vietnamese only: the note above an English-only job description) | Bản mô tả công việc này hiện chỉ có bằng tiếng Anh. Bạn có thể ứng tuyển bằng tiếng Việt hoặc tiếng Anh. | Bản mô tả công việc này chỉ có bằng tiếng Anh. |

## /privacy/

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /privacy/ | page title: Applicant privacy notice — Sol | — | Thông báo bảo mật dành cho ứng viên — Sol |
| /privacy/ | meta description: How Sol collects, uses and stores personal data from job applicants, under the Law on Personal Data Protection 91/2025/QH15. | — | Cách Sol thu thập, sử dụng và lưu trữ dữ liệu cá nhân của ứng viên, theo Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15. |

## /404

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /404 | We can’t find that page. | Trang này không có trong thực đơn. (for “That page is not on the menu.”) | Chúng tôi không tìm thấy trang này. |

## Names that now stay as written

The brief says dish, wine and drink names stay as written in both languages. The old site translated these; they now show the English name on the Vietnamese page too. Say if any should go back.

| Page | English | Old VI | New VI |
| --- | --- | --- | --- |
| /menu/ | Marinated olives | Ô liu ướp | Marinated olives (as written) |
| /menu/ | Meatballs with ricotta | Thịt viên với ricotta | Meatballs with ricotta (as written) |
| /menu/ | Bain’s spinach salad | Salad rau chân vịt Bain | Bain’s spinach salad (as written) |
| /menu/ | Caesar salad | Salad Caesar | Caesar salad (as written) |
| /menu/bar/ | Seasonal | Bia theo mùa | Seasonal (as written) |
| /menu/bar/ | House sake | Sake của quán | House sake (as written) |
| /menu/bar/ | Still water | Nước suối | Still water (as written) |
| /menu/bar/ | Sparkling water | Nước có ga | Sparkling water (as written) |
| /menu/bar/ | Lemonade | Nước chanh | Lemonade (as written) |
| /menu/bar/ | Alishan iced tea | Trà đá Alishan | Alishan iced tea (as written) |
| /menu/bar/ | Ginger beer | Bia gừng | Ginger beer (as written) |

## Questions for Linh

1. **Names.** Three Vietnamese reviewers suggested bringing back the old Vietnamese for the generic items in the table above (still water, lemonade, ginger beer, which can read as a beer, marinated olives and so on) and keeping true names (Negroni, Gricia, Dr Pepper, the wines) as written. Say which you prefer.
2. **Service charge.** The menus say “phí dịch vụ” (old text); /jobs/ says “phí phục vụ” (the benefits list, and now the Host pay line). One term site-wide?
3. **Spelling.** Tone marks follow the older style throughout (tòa, thỏa, Cộng hòa); the three “toà” in this build were changed to “tòa” to match.
4. **Role pages.** The three filled job descriptions stay in English, with one Vietnamese line saying so. The six opening-team pages are fully in Vietnamese.
