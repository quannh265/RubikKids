# Rubik Kids — bản thử nghiệm 1.0.1

## Chạy ngay
- Mở `Rubik-Kids.html` bằng Chrome, Edge hoặc Firefox trên máy tính (không cần cài đặt). Đây là bản một file, bao gồm cả bộ giải và mô hình 3D cho khối lập phương.
- Để phát triển, mở thư mục chứa `index.html`, `engine.js` và `app.js`, chạy `python -m http.server 8000`, rồi truy cập `http://localhost:8000`.
- Để dùng camera trực tiếp trên điện thoại, triển khai các file tĩnh lên HTTPS (GitHub Pages, Netlify, Cloudflare Pages...). Không cần máy chủ xử lý ảnh. Trình duyệt phải cấp quyền camera. Nếu không, dùng nút chọn ảnh.
- Mô hình các loại đặc biệt phụ thuộc CDN cubing.js; các loại khối lập phương không cần Internet. Nếu CDN lỗi, ứng dụng báo không tải được.

## Phạm vi thực hiện
- 2×2: giải trạng thái màu hợp lệ theo bộ màu Rubik chuẩn (trắng/vàng, đỏ/cam, xanh lá/xanh dương, đúng thứ tự quanh góc), dùng IDA* với góc cố định theo định hướng. Có thể kết thúc ở hướng khác với ban đầu.
- 3×3: giải trạng thái màu hợp lệ bằng bộ giải hai giai đoạn, dùng bảng chuyển trạng thái và bảng khoảng cách; tự xác định màu tham chiếu từ các tâm. Không cam kết lời giải ngắn nhất.
- 4×4 đến 17×17: mô hình 3D, nhập màu, đọc ảnh thử nghiệm, giải bằng đảo ngược chuỗi xoay đã biết; chưa giải từ trạng thái màu tùy ý. Hỗ trợ U R F D L B, hậu tố 2 hoặc ', wide Rw/3Rw, x/y/z.
- Pyraminx, Skewb, Megaminx, Square-1, Clock, FTO, Kilominx, Gigaminx: tích hợp mô hình cubing.js trực tuyến và đảo chuỗi xoay; chưa xác minh trực tiếp CDN trong môi trường thực thi này. Không hỗ trợ giải từ ảnh/màu bất kỳ. Các biến thể còn lại mới là danh mục.
- Nhận ảnh: đọc vùng giữa từng ô theo HSV; phải căn vùng lấy mẫu thủ công, chụp đúng hướng, ánh sáng tốt; chưa có nhận dạng phối cảnh/tự phát hiện đường viền. Không gửi ảnh lên server.
- Lưu trạng thái màu và lịch sử xoay trên trình duyệt nếu localStorage khả dụng. Chưa lưu riêng toàn bộ phiên hướng dẫn/tiến độ để tiếp tục đúng bước. Giọng tiếng Việt tùy giọng có sẵn của hệ điều hành.

## Mã nguồn
- `engine.js`: hình học, phép xoay, kiểm tra trạng thái, worker giải 2×2/3×3.
- `app.js`: giao diện, mô phỏng 3D bằng Canvas và phép chiếu 3D, nhập màu/ảnh, điều khiển, lưu trạng thái.
- `index.html`: giao diện responsive và CSS.
- `test.mjs`: kiểm tra thuật toán offline bằng Node.js: `node test.mjs`.
- `Rubik-Kids.html`: bản đóng gói một file.

## Kiểm thử
Đã kiểm tra thuật toán với trạng thái xáo trộn 2×2, 3×3, phép quay toàn khối; khối 4, 7, 17 tầng bằng chuỗi đảo; thử luồng trình duyệt Chromium bằng cách nạp HTML nội tuyến (môi trường chặn điều hướng URL trực tiếp), bao gồm giải, tiến/lùi, tự chạy, kiểm tra thiếu màu, 5×5 và kích thước mobile. Chưa thử camera vật lý, chất lượng nhận diện ảnh ngoài đời, CDN loại đặc biệt, Safari/iOS, hoặc thử nghiệm với trẻ em. Cần kiểm thử thêm trước khi gọi là bản sản phẩm chính thức.

Thư viện tùy chọn: cubing.js, https://js.cubing.net/ (xem giấy phép thư viện khi triển khai sản phẩm). Không đóng gói thư viện này vào bản cục bộ.

## V1.0.1 — sửa chuyển động xoay
- WebGL depth buffer và bộ đệm độ sâu CPU dự phòng, thay vì chỉ sắp xếp mặt theo độ sâu trung bình.
- Hoạt ảnh và hoán vị dùng chung `moveAngle`; cập nhật trạng thái sau khi chuyển động kết thúc.
- Xem thử không đổi tiến độ; ngăn vòng tự chạy cũ tiếp tục khi tạm dừng/chạy lại; xác minh trạng thái cuối.
- Kiểm thử Chromium: 2×2, 3×3, 4×4 (xoay và xoay ngược); giải 3×3 từ màu xáo trộn 20 động tác thành 22 bước, kiểm tra sau mỗi bước, xem thử/quay lại; 2×2 tự chạy/tạm dừng/tiếp tục. Không có lỗi JavaScript. Chromium môi trường kiểm thử dùng CPU, chưa xác minh nhánh WebGL trên thiết bị thật.
- Chạy lại kiểm thử UI: cài Python Playwright và Chromium (`pip install playwright`, `playwright install chromium`), sau đó `python test_ui.py`. Đặt biến `CHROMIUM_PATH` nếu dùng Chromium hệ thống.
- Mã nguồn V1.0.1 được lưu trên GitHub; chưa triển khai GitHub Pages.

## Cài trên iPad như ứng dụng

1. Triển khai thư mục này trên HTTPS, ví dụ GitHub Pages, Netlify hoặc Cloudflare Pages. Camera trực tiếp cần HTTPS hoặc `localhost`.
2. Mở `index.html` bằng Safari trên iPad.
3. Chạm **Chia sẻ** → **Thêm vào Màn hình chính** → **Thêm**.
4. Mở RubikKids từ biểu tượng mới để chạy toàn màn hình.

Ứng dụng lưu app shell và bộ giải nội bộ để có thể mở lại khi mất mạng. Mô hình các loại Rubik đặc biệt dùng CDN `cubing.js`, nên vẫn cần Internet nếu tài nguyên đó chưa được trình duyệt lưu lại.


## V1.0.2 — hiển thị Rubik biến thể và chất liệu bóng
- Giữ bản PWA/iPad và nhập màu mới từ commit 16e1fb4. Cache app shell v3 có thêm `variant-view.js`.
- Mô hình biến thể chỉ được đánh dấu sẵn sàng sau khi phát hiện bề mặt vẽ. Ưu tiên 3D, dự phòng 2D; Clock và Square-1 dùng 2D theo thư viện. Nếu không tải được CDN, có hình minh họa cục bộ (không phản ánh trạng thái), thông báo và nút thử lại. Không cho giải khi chưa có mô hình/công thức.
- Thêm Kilominx và Gigaminx vào danh sách mô hình thư viện; các biến thể còn lại vẫn là danh mục nếu chưa hỗ trợ.
- GPU và CPU dùng chung hiệu ứng bóng, viền vát và ánh sáng cho khối lập phương; không thay đổi bộ giải.
- Mô hình tương tác biến thể cần Internet; không cam kết 3D trên thiết bị không hỗ trợ WebGL. Kiểm thử trình duyệt thực với CDN và Safari/iPad vẫn cần thực hiện.

Chạy kiểm thử logic mới: `node test_variants.mjs`. Các trường hợp tải thư viện/3D/2D được mô phỏng; không thay thế kiểm thử CDN trên trình duyệt thật.
