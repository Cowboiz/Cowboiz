# Cowboiz — GitHub profile & portfolio

Bộ mã nguồn tối giản, đen/đỏ, dành cho Nguyen Van Tai (@Cowboiz), định vị Software Engineer / AI Developer.

## 1. Xem thử trên Windows

Giải nén toàn bộ file ZIP, mở thư mục vừa giải nén bằng VS Code. Trong Terminal PowerShell:

```powershell
node --version
npm run check
python -m http.server 4173 --directory docs
```

Mở http://localhost:4173. Nếu máy dùng Python Launcher, thay `python` bằng `py`. Không cần npm install, database, dịch vụ backend hay token để preview. Giữ terminal đang chạy; Ctrl+C để dừng server.

## 2. Cá nhân hóa nội dung

Mở `docs/content.json` — nguồn nội dung chung của README và portfolio:

- `name`, `role`, `tagline`, `intro`, `about`: thông tin cá nhân.
- `projects`: mô tả, problem, approach, highlights, stack, repoUrl, demoUrl, category và status.
- `skills`: nhóm kỹ năng. Không sử dụng phần trăm năng lực giả.
- `notes`: bài viết đang soạn; thêm url khi bài viết đã được xuất bản.
- `email`, `linkedinUrl`, `resumeUrl`: chỉ điền link mà bạn muốn công khai.
- `excludeRepositories`: danh sách repo không hiện trong danh mục hoạt động. Tổng số vẫn đếm mọi repo public không fork.
- `siteUrl`: URL website sau khi deploy.

Các thông tin dự án hiện là bản nháp dựa trên LocalMind và bài luyện C++ LoyaltyCard. Hãy xác nhận lại nội dung, tiến độ và link trước khi public. Không thêm nội dung riêng tư hoặc token.

Sau mỗi lần sửa:

```powershell
npm run generate
npm run check
```

`README.md` và 4 SVG sẽ được tái tạo. Website lấy dữ liệu trực tiếp từ content.json khi load. Thay CSS trong `docs/assets/style.css` để điều chỉnh màu sắc và layout. Hình minh họa project là concept, không phải screenshot thật.

## 3. Tạo GitHub profile

Trên https://github.com/new, tạo repo có tên **Cowboiz** (trùng username), chọn **Public**. Nếu repo mới chưa có nội dung, đừng tích khởi tạo README, .gitignore hoặc license.

Nếu repo Cowboiz/Cowboiz đã tồn tại: dừng lại, clone repo đó và lưu lại README cũ, review diff trước khi hợp nhất; đừng force push.

Trong thư mục **chứa README.md, docs, scripts và .github** (PowerShell):

```powershell
git init -b main
git add .
git commit -m "feat: create personal profile and portfolio"
git remote add origin https://github.com/Cowboiz/Cowboiz.git
git push -u origin main
```

GitHub sẽ hiển thị README công khai từ repo cùng tên username. Xem tại https://github.com/Cowboiz.

## 4. Kích hoạt GitHub Pages

1. Mở repo Cowboiz/Cowboiz → Settings → Pages.
2. Trong Build and deployment → Source chọn **GitHub Actions**.
3. Vào Actions → **Refresh profile and publish portfolio** → Run workflow, branch main.
4. Chờ workflow thành công. Portfolio dự kiến tại https://cowboiz.github.io/Cowboiz/ (URL chính xác xem trong bước Deploy hoặc Settings → Pages).

Workflow refresh dữ liệu public và tái tạo README, commit khi có thay đổi, rồi deploy thư mục docs lên Pages. Chạy mỗi ngày (02:17 UTC), mỗi lần push main hoặc khi bấm Run workflow.

Nếu commit bị từ chối, kiểm tra Settings → Actions → General → Workflow permissions và branch protection. Không thêm personal access token nếu không thực sự cần. Workflow dùng GITHUB_TOKEN có sẵn và không chuyển token vào website. Nếu deploy bị lỗi vì Pages chưa bật, bật Pages rồi Run workflow lại.

Nếu muốn URL gọn https://cowboiz.github.io/ thì dùng repo riêng Cowboiz.github.io cho website và giữ repo Cowboiz cho README. Kit này cố ý dùng một repo để dễ bảo trì.

## 5. Cập nhật định kỳ

```powershell
git pull --ff-only
# Sửa docs/content.json
npm run generate
npm run check
git add .
git commit -m "docs: update portfolio content"
git push
```

Workflow lịch có thể tạo commit trên main nên luôn pull trước khi sửa. Không chạy sync khi chưa cần; để Actions cập nhật snapshot tự động. Nếu GitHub API tạm lỗi, snapshot cũ được giữ lại. Nếu chưa sync lần nào, thống kê hiển thị dấu gạch ngang, không có số liệu giả.

## Kiến trúc thư mục

```text
README.md                     GitHub profile (tự tạo)
profile/                      Header + số liệu SVG sáng/tối
docs/
  index.html                  Portfolio
  content.json                Nội dung chỉnh sửa
  github.json                 Snapshot public GitHub (tự tạo)
  assets/style.css            Thiết kế
  assets/app.js               Render, lọc project, modal chi tiết
scripts/generate-profile.mjs   Tạo README và SVG
scripts/sync-github.mjs         Thu thập dữ liệu public, không tính fork
.github/workflows/profile-and-pages.yml
```

## Kiểm tra sau khi lên production

- Profile README hiển thị đúng ở light/dark mode.
- Website mở được trên desktop và mobile, nav điều hướng đúng.
- Filter AI/Software, Project details và nút Escape đóng dialog đúng.
- Social links và project links trỏ tới đúng đích; chỉ hiển thị link khi điền.
- GitHub stats khớp snapshot, không công khai thông tin cá nhân không chủ đích.
- Workflow chạy xanh lần đầu và theo lịch; xem link Pages thực tế.

Tham khảo chính thức:
- https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme
- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
