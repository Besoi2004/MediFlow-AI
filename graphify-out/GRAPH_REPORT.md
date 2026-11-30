# Graph Report - MediFlow-AI  (2026-11-30)

## Corpus Check
- 96 files · ~76,641 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1486 nodes · 3794 edges · 66 communities (52 shown, 14 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 270 edges (avg confidence: 0.91)
- Token cost: 344,882 input · 0 output

## Community Hubs (Navigation)
- Đặt và hủy lịch hẹn
- Test đồ thị và API chat
- Service hội thoại và quota
- Fixture test dùng chung
- Trang app và trạng thái tải
- Cookie khách và đăng nhập
- Kế hoạch 1 và 3
- Phụ thuộc frontend
- Thẻ và nút giao diện
- Test tools và RAG
- Tools của trợ lý
- Thiết kế trợ lý trong spec
- Form đăng nhập và bộ lọc
- Trang lịch hẹn và tư vấn viên
- Kế hoạch 2, 5, 6
- Schema và router API
- Luồng gửi tin và cảnh báo
- Test output guard
- Seed dữ liệu và cấu hình
- Test cờ đỏ
- Bộ dò cờ đỏ
- Danh mục gói khám
- Trang chủ
- Định dạng và chi tiết gói
- Luật cờ đỏ YAML
- Cấu hình shadcn
- Đồ thị agent và prompt
- Chuẩn hóa tiếng Việt và PII
- Gọi API phía frontend
- Luật output guard
- Node đồ thị trong kế hoạch 4
- Trang so sánh gói
- Cấu hình TypeScript
- Migration Alembic
- Hàm trong build_graph
- Kế hoạch 4 trợ lý AI
- Câu mẫu cờ đỏ
- Tổng quan dự án
- Docker Compose Postgres
- Script eval Gemini
- Cấu hình LLM
- JWT và phiên đăng nhập
- Test che PII
- Kiểm chữ và khối cuối lượt
- Test danh mục
- Khởi tạo FastAPI
- Spike thử Gemini
- API gói khám
- Gemini và model giả
- API bệnh viện
- RAG tài liệu chuẩn bị
- Tham số ẩn của tools
- Kiểm tra form đăng ký
- Chạy local
- Kiểm khung giờ trước xác nhận
- Icon file
- Icon globe
- Logo Next.js
- Logo Vercel
- Icon cửa sổ
- Dự án backend

## God Nodes (most connected - your core abstractions)
1. `User` - 41 edges
2. `get_settings()` - 38 edges
3. `PageSkeleton()` - 37 edges
4. `next` - 32 edges
5. `FakeToolModel` - 29 edges
6. `react` - 29 edges
7. `tomorrow_at()` - 28 edges
8. `detect()` - 26 edges
9. `build_graph()` - 26 edges
10. `check()` - 25 edges

## Surprising Connections (you probably didn't know these)
- `Tool search_packages` --semantically_similar_to--> `search_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `Tool compare_packages` --semantically_similar_to--> `compare_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `Tool create_booking` --semantically_similar_to--> `book()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/bookings.py
- `Node safety_check` --references--> `Hit`  [INFERRED]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/safety/red_flags.py
- `llm.get_chat_model()` --references--> `Settings`  [INFERRED]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/config.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Luồng đặt lịch có xác nhận: interrupt → /confirm → resume** — docs_superpowers_plans_2026_11_21_plan_4_agent_tool_create_booking, docs_superpowers_plans_2026_11_21_plan_4_agent_bước_dừng_chờ_xác_nhận_đặt_lịch, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_send_message, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_confirm, docs_superpowers_plans_2026_11_21_plan_4_agent_post_api_conversations_id_confirm, backend_app_services_booking_create_booking, docs_superpowers_plans_2026_11_21_plan_4_agent_schemas_turnout [EXTRACTED 1.00]
- **Khách chưa đăng nhập: cookie khách → chuyển hội thoại khi đăng nhập** — docs_superpowers_plans_2026_11_21_plan_4_agent_guest_ensure_guest, docs_superpowers_plans_2026_11_21_plan_4_agent_guest_read_guest, docs_superpowers_plans_2026_11_21_plan_4_agent_guest_parse_guest, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_get_conversation, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_claim_guest_conversations, backend_app_api_auth_register, backend_app_api_auth_login [EXTRACTED 1.00]
- **Đồ thị LangGraph safety_check → agent ⇄ tools → output_guard** — docs_superpowers_plans_2026_11_21_plan_4_agent_graph_build_graph, docs_superpowers_plans_2026_11_21_plan_4_agent_node_safety_check, docs_superpowers_plans_2026_11_21_plan_4_agent_node_urgent_response, docs_superpowers_plans_2026_11_21_plan_4_agent_node_agent, docs_superpowers_plans_2026_11_21_plan_4_agent_node_tools, docs_superpowers_plans_2026_11_21_plan_4_agent_node_output_guard [EXTRACTED 1.00]
- **create_booking joins Package, TimeSlot and Booking under a row lock** — backend_app_services_booking_create_booking, backend_app_services_catalog_get_package, backend_app_services_booking_lock, backend_app_models_package, backend_app_models_timeslot, backend_app_models_booking [EXTRACTED 1.00]
- **Chuỗi sáu kế hoạch thực hiện theo thứ tự** — claude_ke_hoach_1, claude_ke_hoach_2, claude_ke_hoach_3, claude_ke_hoach_4, claude_ke_hoach_5, claude_ke_hoach_6 [EXTRACTED 1.00]
- **Môi trường chạy cục bộ: Docker, backend, database** — claude_docker_desktop, claude_backend, claude_postgres_127_0_0_1, claude_backend_env [INFERRED 0.85]
- **Safety layers: safety_check, check_symptoms, output_guard, PII masking** — docs_superpowers_specs_2026_11_21_mediflow_ai_design_safety_check, docs_superpowers_specs_2026_11_21_mediflow_ai_design_check_symptoms, docs_superpowers_specs_2026_11_21_mediflow_ai_design_output_guard, docs_superpowers_specs_2026_11_21_mediflow_ai_design_pii_protection [EXTRACTED 0.95]
- **Simulated prep documents forming RAG corpus** — backend_data_prep_docs_kham_phu_khoa, backend_data_prep_docs_ngay_kham, backend_data_prep_docs_nhin_an_va_lay_mau, backend_data_prep_docs_sieu_am, backend_data_prep_docs_x_quang [INFERRED 0.95]
- **Booking core flow (slots, create, cancel, checklist)** — docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_list_available_slots, docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_create_booking, docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_cancel_booking, docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_prep_checklist [EXTRACTED 0.90]
- **Frontend foundation (api, format, auth, proxy)** — docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_api_wrapper, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_format_lib, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_auth_provider, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_proxy_ts [EXTRACTED 0.90]
- **Rule-based safety layer (red_flags, pii, output_guard)** — docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_red_flags, docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_pii_redact, docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_output_guard, docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_normalize_vi [EXTRACTED 0.95]
- **Floating assistant UI components** — docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_assistantprovider, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_assistantwidget, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_messagelist, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_blockview, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_bookingconfirm [EXTRACTED 0.90]
- **Cloud deploy stack (Neon, Render, Vercel)** — docs_superpowers_plans_2026_11_21_plan_6_deploy_neon, docs_superpowers_plans_2026_11_21_plan_6_deploy_render, docs_superpowers_plans_2026_11_21_plan_6_deploy_vercel [EXTRACTED 0.95]

## Communities (66 total, 14 thin omitted)

### Community 0 - "Đặt và hủy lịch hẹn"
Cohesion: 0.06
Nodes (53): book(), cancel(), checklist(), my_bookings(), raise_http(), alerts(), all_bookings(), cancel() (+45 more)

### Community 1 - "Test đồ thị và API chat"
Cohesion: 0.06
Nodes (59): get_checkpointer(), make_checkpointer(), psycopg_url(), turn_input(), ChatMessage, tomorrow_at(), ai_tool(), FakeToolModel (+51 more)

### Community 2 - "Service hội thoại và quota"
Cohesion: 0.07
Nodes (34): me(), confirm(), create(), get(), _guest(), _raise(), send(), verify_password() (+26 more)

### Community 3 - "Fixture test dùng chung"
Cohesion: 0.06
Nodes (26): agent_with(), _make(), catalog(), check_test_url(), client(), _client_for(), consultant_client(), ctx() (+18 more)

### Community 4 - "Trang app và trạng thái tải"
Cohesion: 0.09
Nodes (32): metadata, Page(), BookView(), confirm(), metadata, Page(), metadata, Page() (+24 more)

### Community 5 - "Cookie khách và đăng nhập"
Cohesion: 0.07
Nodes (19): login(), logout(), register(), Settings, ensure_guest(), parse_guest(), read_guest(), sign_guest() (+11 more)

### Community 6 - "Kế hoạch 1 và 3"
Cohesion: 0.08
Nodes (36): app.auth (JWT cookie, current_user, require_role), cancel_booking, services.catalog (search_packages, compare_packages), create_booking (SELECT FOR UPDATE, price snapshot), 7 business models (User, Hospital, Package, ServiceItem, PackageItem, TimeSlot, Booking), Ke hoach 1: Khoi tao du an + nen backend, list_available_slots, prep_checklist (+28 more)

### Community 7 - "Phụ thuộc frontend"
Cohesion: 0.06
Nodes (39): frontend/AGENTS.md (nextjs-agent-rules), eslintConfig, dependencies, @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.5.2, date-fns@^4.4.0, lucide-react@^1.77.0 (+31 more)

### Community 8 - "Thẻ và nút giao diện"
Cohesion: 0.10
Nodes (23): AppLayout(), PrepChecklist(), SiteHeader(), Badge(), badgeVariants, Button(), buttonVariants, Calendar() (+15 more)

### Community 9 - "Test tools và RAG"
Cohesion: 0.11
Nodes (24): Chunk, chunk_markdown(), search_prep_docs(), seed_prep_docs(), execute_tool_call(), PrepChunk, test_chunk_markdown_by_heading(), test_chunk_markdown_skips_empty_intro() (+16 more)

### Community 10 - "Tools của trợ lý"
Cohesion: 0.10
Nodes (16): _brief(), check_symptoms(), compare_packages(), create_booking(), _error(), get_available_slots(), get_package_details(), get_prep_checklist() (+8 more)

### Community 11 - "Thiết kế trợ lý trong spec"
Cohesion: 0.07
Nodes (35): Fasting rules (8-10h blood, 6h abdominal ultrasound, none for chest X-ray), Prep doc: gynecological exam, Prep doc: exam day, Prep doc: fasting and blood draw, No metal items for X-ray; tell staff if pregnant, Pelvic ultrasound full-bladder preparation, Prep doc: ultrasound, Prep doc: X-ray (+27 more)

### Community 12 - "Form đăng nhập và bộ lọc"
Cohesion: 0.11
Nodes (26): metadata, Page(), LoginView(), onSubmit(), metadata, Page(), FIELDS, RegisterView() (+18 more)

### Community 13 - "Trang lịch hẹn và tư vấn viên"
Cohesion: 0.15
Nodes (25): BookingsView(), cancel(), ConsultantView(), cancel(), STATUS_ITEMS, BookingCard(), togglePrep(), ErrorState() (+17 more)

### Community 14 - "Kế hoạch 2, 5, 6"
Cohesion: 0.07
Nodes (27): Kế hoạch 2: Lõi an toàn, FORBIDDEN_PHRASES (diagnosis/prescription ban), normalize_vi (textnorm), output_guard module (check, find_amounts, find_package_codes), pii.redact, red_flags module (detect, evaluate_codes, worst), red_flags.yaml rules, Kế hoạch 5: Trợ lý AI trên giao diện (+19 more)

### Community 15 - "Schema và router API"
Cohesion: 0.12
Nodes (12): get_db(), BookingIn, CompareOut, CompareRow, ConfirmIn, ConversationOut, ItemOut, LoginIn (+4 more)

### Community 16 - "Luồng gửi tin và cảnh báo"
Cohesion: 0.12
Nodes (30): require_role(), _enum(), GET /api/consultant/alerts, GET /api/consultant/conversations/{id}, GET /api/conversations/{id}, models.Alert, models.ChatMessage, models.Conversation (+22 more)

### Community 17 - "Test output guard"
Cohesion: 0.14
Nodes (25): check(), find_amounts(), find_package_codes(), _seed_guard_args(), test_allowed_medical_wording(), test_code_check_needs_brackets_or_known_hospital(), test_compound_amounts(), test_find_amounts() (+17 more)

### Community 18 - "Seed dữ liệu và cấu hình"
Cohesion: 0.15
Nodes (16): get_embeddings(), get_settings(), Hospital, _load(), main(), seed_catalog(), seed_rag(), seed_slots() (+8 more)

### Community 19 - "Test cờ đỏ"
Cohesion: 0.14
Nodes (22): detect(), evaluate_codes(), Hit, worst(), _strip_marks(), test_bad_yaml_is_rejected(), test_corpus_detected(), test_corpus_no_false_alarm() (+14 more)

### Community 20 - "Bộ dò cờ đỏ"
Cohesion: 0.13
Nodes (16): _clause_before(), Grammar, _grammar(), single_words(), _list_goes_on(), _load(), _negated(), Pattern (+8 more)

### Community 21 - "Danh mục gói khám"
Cohesion: 0.17
Nodes (15): Package, ChecklistItem, PackageDetailOut, PackageSummary, _active_packages(), CatalogError, compare_packages(), get_hospital() (+7 more)

### Community 22 - "Trang chủ"
Cohesion: 0.10
Nodes (22): Arrow(), Check(), css(), Home(), HOSPITALS, KIT, metadata, PRICES (+14 more)

### Community 23 - "Định dạng và chi tiết gói"
Cohesion: 0.19
Nodes (18): metadata, Page(), PackageDetailView(), BookingSummary(), Disclaimer(), dayKeyVN(), formatAudience(), formatDateTimeVN() (+10 more)

### Community 24 - "Luật cờ đỏ YAML"
Cohesion: 0.09
Nodes (21): accented_negations, exact, except, phrases, exact, except, not_after, phrases (+13 more)

### Community 25 - "Cấu hình shadcn"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 26 - "Đồ thị agent và prompt"
Cohesion: 0.14
Nodes (6): flag_of(), _page(), _profile(), system_prompt(), AgentContext, AgentState

### Community 27 - "Chuẩn hóa tiếng Việt và PII"
Cohesion: 0.16
Nodes (10): _forbidden_sentences(), _grammar(), alt(), form(), _marks_optional(), _name_end(), _redact_names(), has_vi_marks() (+2 more)

### Community 28 - "Gọi API phía frontend"
Cohesion: 0.15
Nodes (13): jetbrains, metadata, reddit, RootLayout(), Auth, AuthContext, AuthProvider(), fetchMe() (+5 more)

### Community 29 - "Luật output guard"
Cohesion: 0.15
Nodes (10): _after_last_connector(), _amount_patterns(), _contains(), _decimal(), _Grammar, _hospital_mentions(), _is_forbidden(), _restated() (+2 more)

### Community 30 - "Node đồ thị trong kế hoạch 4"
Cohesion: 0.18
Nodes (18): graph.build_graph(), Node agent, Node output_guard, Node safety_check, Node tools, Node urgent_response, output_guard.DISCLAIMER, output_guard.SAFE_FALLBACK (+10 more)

### Community 31 - "Trang so sánh gói"
Cohesion: 0.18
Nodes (13): metadata, Page(), CompareView(), CompareTable(), CompareData, Gender, PackageDetail, PackageItem (+5 more)

### Community 32 - "Cấu hình TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 33 - "Migration Alembic"
Cohesion: 0.17
Nodes (7): run_migrations_offline(), run_migrations_online(), _url(), upgrade(), downgrade(), upgrade(), test_migration_creates_business_tables()

### Community 34 - "Hàm trong build_graph"
Cohesion: 0.15
Nodes (10): build_graph(), agent(), output_guard(), prompt(), safety_check(), tools(), _customer_texts(), get_agent() (+2 more)

### Community 35 - "Kế hoạch 4 trợ lý AI"
Cohesion: 0.16
Nodes (14): symptom_code, Kế hoạch 4: Trợ lý AI ở backend (LangGraph + Gemini), Bộ hội thoại mẫu conversations.yaml, checkpoint.get_checkpointer(), checkpoint.make_checkpointer(), LangGraph, test_graph.test_postgres_checkpointer_resumes_in_new_graph(), test_graph.test_symptom_tool_escalates() (+6 more)

### Community 36 - "Câu mẫu cờ đỏ"
Cohesion: 0.12
Nodes (16): co_giat, dau_bung_du_doi, dau_keo_dai, dau_nguc, dot_quy, ho_keo_dai, kho_tho, khoi_u (+8 more)

### Community 37 - "Tổng quan dự án"
Cohesion: 0.13
Nodes (16): frontend/AGENTS.md, Frontend Next.js 16, Đồ thị tri thức graphify-out, Kế hoạch 1: khởi tạo và backend, Kế hoạch 2: lõi an toàn, Kế hoạch 3: giao diện đặt khám, Kế hoạch 4: agent, Kế hoạch 5: trợ lý trên giao diện (+8 more)

### Community 38 - "Docker Compose Postgres"
Cohesion: 0.12
Nodes (16): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+8 more)

### Community 39 - "Script eval Gemini"
Cohesion: 0.16
Nodes (4): get_chat_model(), main(), Pacer, graph.turn_input()

### Community 41 - "JWT và phiên đăng nhập"
Cohesion: 0.19
Nodes (5): clear_auth_cookie(), create_access_token(), current_user(), optional_user(), set_auth_cookie()

### Community 42 - "Test che PII"
Cohesion: 0.25
Nodes (8): _flags(), redact(), test_decomposed_accents_are_redacted(), test_keeps_non_pii(), test_long_text_is_fast(), test_redact_never_hides_red_flags(), test_redacts(), test_redacts_several_in_one_message()

### Community 43 - "Kiểm chữ và khối cuối lượt"
Cohesion: 0.21
Nodes (6): finish_blocks(), guard_kwargs(), pending_reply(), message_text(), run_scenario(), collect()

### Community 44 - "Test danh mục"
Cohesion: 0.18
Nodes (3): test_city_filter_common_spellings(), test_city_filter_ignores_accents_and_case(), test_compare_errors()

### Community 45 - "Khởi tạo FastAPI"
Cohesion: 0.18
Nodes (3): health(), _message(), validation_error()

### Community 46 - "Spike thử Gemini"
Cohesion: 0.20
Nodes (4): get_available_slots(), Intake, main(), search_packages()

### Community 47 - "API gói khám"
Cohesion: 0.24
Nodes (4): compare_packages(), package_detail(), search_packages(), Tool compare_packages

### Community 48 - "Gemini và model giả"
Cohesion: 0.24
Nodes (10): fakes.FakeToolModel, Google Gemini, graph.get_agent(), llm.get_chat_model(), llm.get_embeddings(), llm.message_text(), test_chat_api.agent_with, test_chat_api.test_bad_text_rejected_without_llm() (+2 more)

### Community 50 - "API bệnh viện"
Cohesion: 0.43
Nodes (4): hospital_detail(), list_hospitals(), HospitalDetailOut, HospitalOut

### Community 52 - "RAG tài liệu chuẩn bị"
Cohesion: 0.38
Nodes (6): Migration agent_tables, models.PrepChunk, pgvector, rag.search_prep_docs(), rag.seed_prep_docs(), Tài liệu chuẩn bị prep_docs

### Community 53 - "Tham số ẩn của tools"
Cohesion: 0.38
Nodes (6): state.AgentContext, test_tools.test_tools_hide_ctx_from_llm(), Tool search_packages, Tool search_prep_docs, tools.execute_tool_call(), tools.TOOLS

### Community 55 - "Chạy local"
Cohesion: 0.67
Nodes (3): Backend (uv, alembic, seed, pytest), backend/.env (bí mật, không in/commit), Docker Desktop (docker compose up -d)

## Knowledge Gaps
- **29 isolated node(s):** `route group frontend/app/(app)`, `skill superpowers:executing-plans`, `Trang chủ frontend/app/page.tsx (taste-skill)`, `frontend/AGENTS.md`, `README.md (Chạy trên máy khác)` (+24 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 456 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **14 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Plan 1 Task 7: Spike Gemini (tool call, JSON, embedding)` connect `Kế hoạch 1 và 3` to `Spike thử Gemini`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Are the 22 inferred relationships involving `User` (e.g. with `login()` and `_guest()`) actually correct?**
  _`User` has 22 INFERRED edges - model-reasoned connections that need verification._
- **What connects `route group frontend/app/(app)`, `skill superpowers:executing-plans`, `Trang chủ frontend/app/page.tsx (taste-skill)` to the rest of the system?**
  _29 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Đặt và hủy lịch hẹn` be split into smaller, more focused modules?**
  _Cohesion score 0.055043859649122805 - nodes in this community are weakly interconnected._
- **Why does `MediFlow-AI Design Spec` connect `Kế hoạch 4 trợ lý AI` to `Thiết kế trợ lý trong spec`, `Node đồ thị trong kế hoạch 4`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Test đồ thị và API chat` be split into smaller, more focused modules?**
  _Cohesion score 0.05934242181234964 - nodes in this community are weakly interconnected._
- **Should `Service hội thoại và quota` be split into smaller, more focused modules?**
  _Cohesion score 0.07355242566510173 - nodes in this community are weakly interconnected._