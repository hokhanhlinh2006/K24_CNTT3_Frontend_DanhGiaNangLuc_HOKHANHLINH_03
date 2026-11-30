# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 03
- **Họ tên: Hồ Khánh Linh**
- **Lớp:CNTT3**
- **Link repository:**
- **Hệ điều hành (Windows/macOS):** macOS
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**
- **Phiên bản Node.js (gõ `node -v`):** v24.5.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Cho trang danh sách dùng hook useProductSearch trong src/ai/useProductSearch_ai.js và chạy API bằng lệnh npm run api:cham.
2. Mở trang danh sách sản phẩm (/products), đợi tải xong danh sách ban đầu (0,1 giây).
3. Gõ "dien" vào ô tìm kiếm và đợi hơn 300 ms để request GET /api/products?q=dien được gửi đi (request này bị API chậm làm trễ 2,5 giây).
4. Trước khi request "dien" trả về (khoảng 0,5 giây sau), đổi nhanh từ khoá sang "laptop" (request GET /api/products?q=laptop chỉ mất 0,1 giây).
```

Kết quả hiển thị:

```text
Ban đầu danh sách cập nhật sang các sản phẩm Laptop đúng với từ khoá "laptop". Tuy nhiên khoảng 2,5 giây sau, khi request "dien" phản hồi về muộn, danh sách bị ghi đè lại thành các sản phẩm "Điện thoại" dù ô tìm kiếm vẫn đang chứa "laptop".
```

Kết quả đúng:

```text
Danh sách phải luôn khớp với từ khoá mới nhất là "laptop" (hiển thị các sản phẩm Laptop); request "dien" cũ hơn phải bị huỷ hoặc kết quả của nó phải bị bỏ qua.
```

#### b) Vì sao hook hiển thị sai

Hook trong `src/ai/useProductSearch_ai.js` không dùng `AbortController` để huỷ request cũ khi `params` thay đổi và không kiểm tra cờ đã huỷ (`cancelled`) trước khi gọi `setData`/`setTotal`. Khi request trước (`q=dien`, trễ 2,5 giây) trả về sau request sau (`q=laptop`, trễ 0,1 giây), callback của request trước vẫn chạy và ghi đè dữ liệu cũ lên giao diện (race condition).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Kiểm tra và sửa lại phần tìm kiếm debounce 300 ms, nhãn bộ lọc và hiển thị phân trang theo đúng đề bài Pha 2 | `src/hooks/useDebounce.js`, `src/pages/ProductsPage.jsx` (delay 300 ms, nhãn `"Tất cả"` / `"Đang kinh doanh"` / `"Ngừng kinh doanh"`, `data-testid="page-current"` hiển thị `"2 / 10"`, tách `searchInput` khỏi URL trước khi debounce) | Sửa | Ban đầu `useDebounce` đặt 350 ms, `page-current` chỉ bọc mỗi `{page}` thiếu `/ {pageCount}`, nhãn select chưa khớp đề và đổi `page` về 1 ngay khi gõ ký tự đầu tiên khiến gõ `"dien"` từ trang 2 bị gửi 2 request | Chạy kiểm thử Vitest với `mock-api/server.js`: gõ liền `d -> di -> die -> dien` từ trang 2 chỉ ghi nhận đúng 1 request `GET /api/products?q=dien`, `page-current` hiển thị `"2 / 10"` |
| 2 | Hoàn thiện hook `useProductSearch` dùng `AbortController` và xử lý đồng bộ URL, Back/Forward, trường hợp biên | `src/hooks/useProductSearch.js`, `src/pages/ProductsPage.jsx` (`AbortController` + cờ `cancelled`, trim `q`, chuẩn hoá `page=-3` và `page=999` khi `!error`, `lastCommittedQuery` giữ Back/Forward ổn định) | Giữ và sửa | Giữ logic huỷ request bằng `AbortController`; bổ sung điều kiện `!error` khi kẹp `page > pageCount` và đồng bộ `lastCommittedQuery` để Back/Forward không bị timer debounce ghi đè URL | Chạy thử với `npm run api:cham` (`q=dien` rồi `q=laptop`): log server ghi nhận request `q=dien` có `aborted: true`, giao diện giữ nguyên kết quả `Laptop`; kiểm thử `page=-3`, `page=999`, `api:loi` và Back/Forward đều đạt |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng (ví dụ `"   "`): `ProductsPage.jsx` và `useProductSearch.js` gọi `.trim()` trước khi cập nhật URL và gửi tham số `q`, nên khi ô tìm kiếm rỗng và người dùng gõ khoảng trắng sẽ không gửi request dư thừa.
- Số trang không hợp lệ trên URL (ví dụ `page=-3`, `page=0`, `page=abc`): hàm `readPage` đưa về trang `1`, đồng thời chuẩn hoá lại query `page` trên URL bằng `replace: true`.
- Số trang lớn hơn tổng số trang (ví dụ `page=999`): sau khi tải xong và không có lỗi API (`!loading && !error`), tự động chuyển về trang cuối `pageCount` bằng `replace: true`; khi API trả lỗi (`npm run api:loi`), giữ nguyên số trang để người dùng bấm "Thử lại".
