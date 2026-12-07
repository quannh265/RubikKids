# RubikKids PWA cho iPad

## Ý định
Biến ứng dụng tĩnh RubikKids thành Progressive Web App có thể thêm vào Màn hình chính trên iPad/iPhone bằng Safari, mở toàn màn hình, tải lại giao diện khi mất mạng và giữ nguyên luồng giải Rubik hiện có.

## Mục tiêu
- Cài được từ Safari trên iPad qua Share → Add to Home Screen.
- Có tên, màu giao diện và icon đúng với RubikKids.
- Cache các file nội bộ cần cho app khởi động offline.
- Hiển thị trạng thái online/offline và hướng dẫn cài đặt phù hợp với iPad/iPhone.
- Không gửi ảnh Rubik lên máy chủ.
- Không làm thay đổi thuật toán giải hoặc dữ liệu localStorage hiện tại.

## Ngoài phạm vi
- Đóng gói App Store bằng Xcode/Capacitor.
- Đồng bộ dữ liệu qua tài khoản.
- Đảm bảo các mô hình Rubik đặc biệt từ CDN chạy offline. Các loại này vẫn cần Internet lần đầu và khi CDN chưa được cache.

## Ràng buộc
- Giữ app không cần build tool hoặc backend.
- Camera trực tiếp tiếp tục yêu cầu HTTPS hoặc localhost theo giới hạn của trình duyệt.
- Dùng icon PNG trong repo để tương thích iPadOS.
- Service worker chỉ cache file nội bộ, không cache API/CDN động.

## Phương án
1. PWA thuần với manifest, service worker và phần hướng dẫn trong app. Phù hợp repo HTML/CSS/JS hiện tại và triển khai tĩnh.
2. Capacitor native. Cho trải nghiệm App Store tốt hơn nhưng phát sinh project iOS, signing và quy trình phát hành.
3. Chỉ thêm bookmark hướng dẫn. Dễ làm nhưng không có offline cache, icon chuẩn hoặc app shell.

Chọn phương án 1 vì đáp ứng cài đặt trên iPad với ít thay đổi nhất và không cần backend hay tài khoản Apple Developer.

## Thiết kế
- `manifest.webmanifest` khai báo tên, short name, start URL, display standalone, màu theme/background và các icon 192/512.
- `sw.js` dùng cache-first cho app shell gồm `index.html`, `app.js`, `engine.js`, manifest và icon. Khi cập nhật bản phát hành, đổi tên cache để activate dọn cache cũ.
- `index.html` thêm manifest link, theme/meta iOS, nút `Cài app` và vùng trạng thái cài đặt. Nút chỉ hiển thị hướng dẫn khi trình duyệt hỗ trợ hoặc đang chạy trên iPad/iPhone chưa standalone.
- `app.js` đăng ký service worker, cập nhật trạng thái mạng, xử lý nút cài đặt theo `beforeinstallprompt` nếu có và hiển thị hướng dẫn Safari khi iPadOS không cung cấp prompt tự động.
- `icons/` chứa icon PNG tối thiểu 192x192 và 512x512. Icon tạo từ logo hiện tại, không thay đổi nhận diện.
- README bổ sung hướng dẫn triển khai HTTPS và cài trên iPad, cùng giới hạn offline của CDN Rubik đặc biệt.

## Tiêu chí nghiệm thu
- Mở app qua HTTPS, Safari iPad hiển thị hướng dẫn cài và sau khi thêm vào Home Screen app mở không có thanh địa chỉ.
- Reload khi offline vẫn tải được shell, giao diện, bộ giải 2x2/3x3 và mô hình Canvas nội bộ.
- Khi offline, app báo trạng thái rõ ràng và không làm hỏng các chức năng đang dùng.
- Chrome/Edge có `beforeinstallprompt` thì nút cài dùng prompt native.
- `node test.mjs` và `python test_ui.py` tiếp tục đạt.
