import { QuizQuestion } from './types';

export const ADMIN_PASSWORD = "TDT1234";

// --- QUAN TRỌNG: DÁN URL GOOGLE APPS SCRIPT WEB APP CỦA BẠN VÀO DƯỚI ĐÂY ---
// Ví dụ: "https://script.google.com/macros/s/AKfycb.../exec"
export const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbwlacrefb_82_y2OlkcrSDaSsnPWNxwGuecqslItvLujmHmCTs0v8TeERWyEC6J2ZLurA/exec"; 

export const BEHAVIORS = [
  "Ưu tiên tương tác trực tiếp để làm rõ vấn đề và phối hợp hiệu quả, thay vì chỉ dựa vào quy trình hoặc công cụ.",
  "Ưu tiên tạo ra sản phẩm/giải pháp dùng được sớm để kiểm chứng giá trị, thay vì chờ tài liệu hoàn hảo.",
  "Chủ động hợp tác và trao đổi thường xuyên với khách hàng để cùng tạo ra giải pháp tốt nhất.",
  "Linh hoạt điều chỉnh kế hoạch để tối ưu giá trị cuối cùng, thay vì bảo vệ kế hoạch ban đầu.",
  "Chủ động tìm cách đưa giá trị sử dụng được đến khách hàng sớm nhất có thể, thay vì chờ hoàn thiện toàn bộ.",
  "Sẵn sàng điều chỉnh hướng đi khi có yêu cầu thay đổi dựa trên insight mới và sau khi cùng các bên đánh giá giá trị.",
  "Ưu tiên chia nhỏ công việc để có thể demo và nhận phản hồi thường xuyên, thay vì dồn tất cả đến cuối.",
  "Chủ động duy trì trao đổi thường xuyên với business để đảm bảo mình đang làm đúng điều mang lại giá trị.",
  "Tin tưởng, trao quyền và tạo điều kiện để các thành viên chủ động đưa ra giải pháp và chịu trách nhiệm kết quả.",
  "Ưu tiên trao đổi trực tiếp thay vì chỉ giao tiếp qua văn bản hoặc chat.",
  "Đánh giá tiến độ dựa trên giá trị đã tạo ra cho người dùng, không chỉ dựa vào báo cáo hay tài liệu hoàn thành.",
  "Chủ động sắp xếp công việc để duy trì nhịp làm việc bền vững, tránh tăng tốc ngắn hạn gây kiệt sức dài hạn.",
  "Luôn luôn chú ý và đầu tư vào việc tối ưu và cải tiến để giảm rủi ro và chi phí về sau.",
  "Tìm cách làm đơn giản nhất có thể để đạt mục tiêu, và loại bỏ những việc không tạo ra giá trị.",
  "Chủ động phối hợp với team để tự tổ chức công việc, thay vì chờ chỉ đạo chi tiết từ bên ngoài.",
  "Dành thời gian nhìn lại cách làm việc của mình và chủ động thử cải tiến nhỏ sau mỗi chu kỳ."
];

export const QUOTES = [
  "Agile is not a destination, it is a journey of continuous improvement.",
  "Intelligence is the ability to adapt to change. - Stephen Hawking",
  "Simplicity is the art of maximizing the amount of work not done.",
  "Build projects around motivated individuals.",
  "Working software is the primary measure of progress.",
  "Responding to change over following a plan.",
  "Customer collaboration over contract negotiation.",
  "Individuals and interactions over processes and tools.",
  "Working software over comprehensive documentation.",
  "Fail fast, learn faster.",
  "Done is better than perfect.",
  "Inspect and adapt.",
  "Transparency, Inspection, Adaptation.",
  "Focus on value.",
  "Empowered teams deliver better results.",
  "Continuous attention to technical excellence enhances agility.",
  "The best architectures, requirements, and designs emerge from self-organizing teams.",
  "At regular intervals, the team reflects on how to become more effective.",
  "Agile processes promote sustainable development.",
  "Our highest priority is to satisfy the customer.",
  "Welcome changing requirements, even late in development."
];

const RAW_QUESTIONS_DATA = [
  // Day 1
  { day: 1, q: "Một team nói “Chúng tôi không được thay đổi roadmap vì đã chốt từ đầu năm.” Theo Agile mindset, team này đang:", options: ["Quản lý rủi ro tốt", "Thực hiện đúng quy trình", "Ưu tiên kế hoạch hơn mục tiêu", "Lấy roadmap làm mục tiêu"], ans: 3 },
  { day: 1, q: "Một hạng mục trong roadmap: Hoàn thành đúng hạn; Nhưng không giúp đạt OKR. Theo Agile mindset, ưu tiên là:", options: ["Hoàn thành cho đủ roadmap", "Giữ uy tín cam kết", "Đánh giá lại giá trị và điều chỉnh hướng đi", "Báo cáo hoàn thành"], ans: 2 },
  { day: 1, q: "Trong một dự án, quy trình đã được ban hành rất chi tiết. Tuy nhiên, hai bộ phận đang hiểu khác nhau dẫn đến chậm tiến độ. Bạn nên làm gì?", options: ["Yêu cầu hai bên đọc lại quy trình cho thống nhất", "Chờ họp định kỳ để báo cáo vấn đề", "Tổ chức trao đổi trực tiếp giữa các bên liên quan để làm rõ ngay", "Cập nhật thêm biểu mẫu hướng dẫn chi tiết hơn"], ans: 2 },
  { day: 1, q: "Team đã hoàn thành đầy đủ tài liệu đặc tả, nhưng chưa có gì để demo cho business. Theo Agile mindset, bước tiếp theo nên là:", options: ["Hoàn thiện nốt tài liệu chi tiết", "Trình lãnh đạo phê duyệt tài liệu", "Làm nhanh một bản chạy được để business trải nghiệm", "Chờ đủ tài liệu rồi mới phát triển"], ans: 2 },
  { day: 1, q: "Trong quá trình triển khai, khách hàng phát hiện nhu cầu ban đầu chưa đúng. Bạn nên:", options: ["Từ chối vì không đúng hợp đồng đã ký", "Yêu cầu ký phụ lục hợp đồng trước khi trao đổi", "Trao đổi với khách hàng để cùng điều chỉnh hướng đi phù hợp", "Giữ nguyên vì đã chốt từ đầu"], ans: 2 },
  // Day 2
  { day: 2, q: "Kế hoạch ban đầu cho thấy tính năng A là ưu tiên cao, nhưng dữ liệu mới cho thấy khách hàng cần tính năng B hơn. Theo Agile mindset, bạn nên:", options: ["Giữ kế hoạch vì đã được phê duyệt", "Hoãn thay đổi sang giai đoạn sau", "Đánh giá lại ưu tiên dựa trên giá trị mang lại", "Chờ chỉ đạo từ cấp trên"], ans: 2 },
  { day: 2, q: "Ưu tiên cao nhất là thỏa mãn khách hàng thông qua việc cung cấp giá trị sớm và liên tục, điều này có nghĩa là:", options: ["Hoàn thiện đầy đủ rồi mới ra mắt", "Ra bản sớm để học từ phản hồi khách hàng", "Chờ đối thủ ra trước rồi điều chỉnh", "Phụ thuộc quyết định lãnh đạo"], ans: 1 },
  { day: 2, q: "Business đề xuất thay đổi vì insight mới từ khách hàng. Phản ứng nào phù hợp Agile mindset nhất?", options: ["Từ chối vì đã muộn", "Chấp nhận tất cả thay đổi", "Cùng đánh giá giá trị – rủi ro – ảnh hưởng mục tiêu", "Ghi nhận nhưng không xử lý"], ans: 2 },
  { day: 2, q: "Team chỉ demo khi dự án hoàn tất. Theo Agile mindset, điều gì nên thay đổi?", options: ["Tăng số lượng báo cáo", "Demo định kỳ các phần nhỏ đã hoàn thành", "Chờ hoàn thiện toàn bộ", "Tập trung viết tài liệu test"], ans: 1 },
  { day: 2, q: "Trong dự án, business chỉ tham gia lúc đầu và cuối. Theo Agile mindset thi nên là:", options: ["Giữ nguyên để tiết kiệm thời gian", "Giao tiếp qua văn bản là đủ", "Thiết lập trao đổi thường xuyên giữa business và team", "Để SM làm trung gian toàn bộ"], ans: 2 },
  // Day 3
  { day: 3, q: "Một dự án báo cáo: Hoàn thành 90% tài liệu; Nhưng chưa có gì khách hàng dùng được. Theo Agile mindset, dự án này:", options: ["Gần hoàn thành", "Đúng tiến độ", "Chưa tạo ra giá trị thực", "Thành công về quản lý"], ans: 2 },
  { day: 3, q: "Team có năng lực nhưng chờ chỉ đạo chi tiết. Theo Agile mindset, Lãnh đạo nên:", options: ["Giao việc chi tiết hơn", "Kiểm soát chặt", "Trao quyền và tin tưởng team", "Quyết định thay team"], ans: 2 },
  { day: 3, q: "Một vấn đề phức tạp đang được trao đổi qua email dài. Bạn nên:", options: ["Gửi thêm email", "Tạo thêm tài liệu", "Gọi hoặc trao đổi trực tiếp", "Chờ họp định kỳ"], ans: 2 },
  { day: 3, q: "Team liên tục tăng ca để kịp deadline. Agile mindset khuyến khích:", options: ["Tăng tốc tối đa", "Duy trì nhịp làm việc bền vững", "Thưởng thêm để bù", "Giảm chất lượng"], ans: 1 },
  { day: 3, q: "Có nhiều tính năng nhưng ít được dùng. Agile mindset là:", options: ["Giữ lại vì đã làm", "Thêm hướng dẫn", "Loại bỏ những gì không tạo giá trị", "Chờ phản ánh"], ans: 2 },
  // Day 4 
  { day: 4, q: "Team chờ giao việc từng chi tiết. Theo Agile mindset, team nên:", options: ["Chờ chỉ đạo", "Tuân thủ cứng nhắc", "Tự tổ chức cách làm", "Báo cáo thường xuyên hơn"], ans: 2 },
  { day: 4, q: "Sau mỗi giai đoạn, team chuyển ngay sang việc mới. Agile mindset khuyến khích:", options: ["Tập trung làm tiếp", "Chờ đánh giá cuối năm", "Retrospective để cải tiến", "Chỉ báo cáo kết quả"], ans: 2 },
  { day: 4, q: "Mục tiêu (okr/kpi) và roadmap có quan hệ như thế nào", options: ["Không có liên quan tới nhau", "Roadmap là thể hiện tổng quan về lộ trình triển khai để đạt được mục tiêu đã đề ra", "nan", "nan"], ans: 1 },
  { day: 4, q: "Product backlog đúng theo Agile mindset nên:", options: ["Là danh sách task kỹ thuật", "Là danh sách yêu cầu cố định", "Được ưu tiên theo giá trị mang lại", "Chỉ PO mới được xem"], ans: 2 },
  { day: 4, q: "Cấu trúc của Product Backlog thường sẽ là:", options: ["Epic > User Story", "Feature > User Story", "Initiative > Epic > User Story", "Tất cả đều đúng"], ans: 3 },
  // Placeholder logic for demo purposes
  { day: 21, q: "Ba từ khóa mô tả Agile là:", options: ["Linh hoạt – Thích ứng – Cộng tác", "Lập kế hoạch – Tuân thủ – Báo cáo", "Cấu trúc – Quy trình – Kiểm soát", "Quản lý – Giám sát – Thực thi"], ans: 0 },
  { day: 21, q: "Agile đề cao yếu tố nào trong 4 giá trị?", options: ["Con người và sự tương tác", "Quy trình và công cụ", "Hợp đồng", "Kế hoạch cố định"], ans: 0 },
  { day: 21, q: "Vì sao Agile giúp tăng tốc độ?", options: ["Vì Agile loại bỏ hoàn toàn việc lập kế hoạch", "Vì Agile cho phép giảm thời gian phê duyệt và tài liệu hóa", "Vì Agile tăng cường giám sát cấp quản lý", "Vì Agile làm việc tập trung, cùng mục tiêu"], ans: 3 },
  { day: 21, q: "Vì sao Agile giúp tăng chất lượng?", options: ["Vì Agile giảm bớt số lần kiểm thử", "Vì Agile chỉ định rõ ràng người chịu trách nhiệm chất lượng", "Vì Agile cho phép kiểm thử và phản hồi sớm, liên tục", "Vì Agile tập trung vào hoàn thiện tài liệu chi tiết"], ans: 2 },
  { day: 21, q: "Vì sao Agile giúp tăng mức độ hạnh phúc của nhân viên?", options: ["Vì Agile trao quyền và tạo môi trường tự chủ...", "Vì Agile giảm khối lượng công việc", "Vì Agile tập trung vào kết quả ngắn hạn", "Vì Agile được các Sếp yêu thích"], ans: 0 }
];

const getQuestionsForDay = (day: number): QuizQuestion[] => {
    let questions = RAW_QUESTIONS_DATA.filter(d => d.day === day);
    if (questions.length === 0) {
       questions = RAW_QUESTIONS_DATA.filter(d => d.day === 1);
    }

    return questions.map((q, idx) => ({
        id: day * 100 + idx,
        day: day,
        question: q.q,
        options: q.options,
        correctAnswerIndex: q.ans 
    }));
};

export const TOTAL_DAYS = 21;

export const getAllQuestions = (): Record<number, QuizQuestion[]> => {
    const map: Record<number, QuizQuestion[]> = {};
    for (let i = 1; i <= TOTAL_DAYS; i++) {
        map[i] = getQuestionsForDay(i);
    }
    return map;
};