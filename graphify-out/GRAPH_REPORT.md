# Graph Report - MediFlow-AI  (2026-12-02)

## Corpus Check
- 99 files · ~91,596 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1657 nodes · 4408 edges · 76 communities (63 shown, 13 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 213 edges (avg confidence: 0.9)
- Token cost: 115,940 input · 0 output

## Community Hubs (Navigation)
- Đặt và hủy lịch hẹn
- Trang app và trạng thái tải
- Output guard và test
- Luồng gửi tin và xác nhận
- Agent, service chat, eval
- Test tools, đồ thị, prompt
- Cookie khách và đăng nhập
- Form và bộ lọc giao diện
- Định dạng, thẻ lịch hẹn, khối chat
- Fixture test và khởi tạo app
- Kế hoạch 1 và 3
- Tools tra cứu gói
- Mô hình hội thoại và cảnh báo
- Cấu hình, auth, chat model
- Trang tư vấn viên và xác nhận đặt lịch
- Kế hoạch 2, 5, 6
- Test API chat
- Test đồ thị agent
- Kế hoạch 4 và node đồ thị
- Tools và API gói khám
- Schema và router API
- Seed dữ liệu và test auth
- Gọi API phía frontend
- Logic và provider trợ lý
- Mô hình DB và migration
- Bộ dò cờ đỏ
- Danh mục gói khám
- Luật cờ đỏ YAML
- Form đăng nhập dùng chung
- Test cờ đỏ
- Cấu hình shadcn
- Cấu hình backend và spike Gemini
- Giới hạn đăng nhập sai
- Cấu hình TypeScript
- Chuẩn hóa tiếng Việt và PII
- Test DB và API
- RAG tài liệu chuẩn bị
- Câu mẫu cờ đỏ
- Docker Compose Postgres
- Header và Sheet
- Phụ thuộc dev frontend
- Phụ thuộc frontend
- Tài liệu chuẩn bị (RAG)
- Test bộ chấm eval
- Trang chủ
- Test che PII
- Test danh mục
- Thiết kế trợ lý trong spec
- Bộ chấm eval
- Khung chat nổi
- Checkpoint Postgres
- Trợ lý trên trang chủ
- Layout app và khung đăng nhập
- Mức cờ đỏ
- Danh sách tin nhắn
- Script frontend
- Ghi chú CLAUDE.md
- Kiến trúc và quy tắc đặt lịch
- Vitest và React DOM
- Trợ lý nổi trong spec
- ESLint
- Chuẩn bị siêu âm
- Proxy Next.js
- README
- Cấu hình Next.js
- Icon file
- Icon globe
- Logo Next.js
- Logo Vercel
- Icon cửa sổ
- Dự án backend

## God Nodes (most connected - your core abstractions)
1. `get_settings()` - 45 edges
2. `PageSkeleton()` - 43 edges
3. `next` - 39 edges
4. `react` - 36 edges
5. `Button()` - 35 edges
6. `lucide-react` - 33 edges
7. `tomorrow_at()` - 32 edges
8. `FakeToolModel` - 31 edges
9. `ConsultantView()` - 30 edges
10. `check()` - 29 edges

## Surprising Connections (you probably didn't know these)
- `Tool create_booking` --semantically_similar_to--> `book()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/bookings.py
- `Tool compare_packages` --semantically_similar_to--> `compare_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `Tool search_packages` --semantically_similar_to--> `search_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `Tool get_prep_checklist` --references--> `ChecklistItem`  [EXTRACTED]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/schemas.py
- `llm.get_chat_model()` --references--> `Settings`  [INFERRED]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/config.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Booking core flow (slots, create, cancel, checklist)** — docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_list_available_slots, docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_create_booking, docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_cancel_booking, docs_superpowers_plans_2026_11_21_plan_1_khoi_tao_va_backend_prep_checklist [EXTRACTED 0.90]
- **Frontend foundation (api, format, auth, proxy)** — docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_api_wrapper, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_format_lib, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_auth_provider, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_proxy_ts [EXTRACTED 0.90]
- **Floating assistant UI components** — docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_assistantprovider, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_assistantwidget, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_messagelist, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_blockview, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_bookingconfirm [EXTRACTED 0.90]
- **Rule-based safety layer (red_flags, pii, output_guard)** — docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_red_flags, docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_pii_redact, docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_output_guard, docs_superpowers_plans_2026_11_21_plan_2_loi_an_toan_normalize_vi [EXTRACTED 0.95]
- **Cloud deploy stack (Neon, Render, Vercel)** — docs_superpowers_plans_2026_11_21_plan_6_deploy_neon, docs_superpowers_plans_2026_11_21_plan_6_deploy_render, docs_superpowers_plans_2026_11_21_plan_6_deploy_vercel [EXTRACTED 0.95]
- **Luồng đặt lịch có xác nhận: interrupt → /confirm → resume** — docs_superpowers_plans_2026_11_21_plan_4_agent_tool_create_booking, docs_superpowers_plans_2026_11_21_plan_4_agent_bước_dừng_chờ_xác_nhận_đặt_lịch, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_send_message, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_confirm, docs_superpowers_plans_2026_11_21_plan_4_agent_post_api_conversations_id_confirm, backend_app_services_booking_create_booking, docs_superpowers_plans_2026_11_21_plan_4_agent_schemas_turnout [EXTRACTED 1.00]
- **Khách chưa đăng nhập: cookie khách → chuyển hội thoại khi đăng nhập** — docs_superpowers_plans_2026_11_21_plan_4_agent_guest_ensure_guest, docs_superpowers_plans_2026_11_21_plan_4_agent_guest_read_guest, docs_superpowers_plans_2026_11_21_plan_4_agent_guest_parse_guest, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_get_conversation, docs_superpowers_plans_2026_11_21_plan_4_agent_services_chat_claim_guest_conversations, backend_app_api_auth_register, backend_app_api_auth_login [EXTRACTED 1.00]
- **Đồ thị LangGraph safety_check → agent ⇄ tools → output_guard** — docs_superpowers_plans_2026_11_21_plan_4_agent_graph_build_graph, docs_superpowers_plans_2026_11_21_plan_4_agent_node_safety_check, docs_superpowers_plans_2026_11_21_plan_4_agent_node_urgent_response, docs_superpowers_plans_2026_11_21_plan_4_agent_node_agent, docs_superpowers_plans_2026_11_21_plan_4_agent_node_tools, docs_superpowers_plans_2026_11_21_plan_4_agent_node_output_guard [EXTRACTED 1.00]
- **create_booking joins Package, TimeSlot and Booking under a row lock** — backend_app_services_booking_create_booking, backend_app_services_catalog_get_package, backend_app_services_booking_lock, backend_app_models_package, backend_app_models_timeslot, backend_app_models_booking [EXTRACTED 1.00]
- **Lớp an toàn bằng luật cố định (red_flags, pii, output_guard)** — docs_superpowers_specs_2026_11_21_mediflow_ai_design_red_flags, docs_superpowers_specs_2026_11_21_mediflow_ai_design_pii_masking, docs_superpowers_specs_2026_11_21_mediflow_ai_design_output_guard [EXTRACTED 1.00]
- **Kho tài liệu chuẩn bị khám cho RAG** — backend_data_prep_docs_kham_phu_khoa, backend_data_prep_docs_ngay_kham, backend_data_prep_docs_nhin_an_va_lay_mau, backend_data_prep_docs_sieu_am, backend_data_prep_docs_x_quang [INFERRED 0.85]
- **Luồng đặt lịch qua trợ lý có xác nhận** — docs_superpowers_specs_2026_11_21_mediflow_ai_design_agent_tools, docs_superpowers_specs_2026_11_21_mediflow_ai_design_booking_confirm, docs_superpowers_specs_2026_11_21_mediflow_ai_design_checkpointer, docs_superpowers_specs_2026_11_21_mediflow_ai_design_booking_rule [INFERRED 0.85]

## Communities (76 total, 13 thin omitted)

### Community 0 - "Đặt và hủy lịch hẹn"
Cohesion: 0.05
Nodes (53): _check_slot(), create_booking(), book(), cancel(), checklist(), my_bookings(), raise_http(), alerts() (+45 more)

### Community 1 - "Trang app và trạng thái tải"
Cohesion: 0.12
Nodes (44): metadata, Page(), BookView(), shortWhen(), metadata, Page(), BookingsView(), metadata (+36 more)

### Community 2 - "Output guard và test"
Cohesion: 0.06
Nodes (47): _after_last_connector(), _amount_patterns(), check(), _contains(), _decimal(), find_amounts(), find_package_codes(), _forbidden_sentences() (+39 more)

### Community 3 - "Luồng gửi tin và xác nhận"
Cohesion: 0.08
Nodes (29): me(), confirm(), create(), get(), _guest(), _raise(), send(), MessageOut (+21 more)

### Community 4 - "Agent, service chat, eval"
Cohesion: 0.07
Nodes (19): output_guard(), _customer_texts(), finish_blocks(), flag_of(), guard_kwargs(), pending_reply(), turn_input(), get_embeddings() (+11 more)

### Community 5 - "Test tools, đồ thị, prompt"
Cohesion: 0.07
Nodes (38): build_graph(), agent(), prompt(), safety_check(), tools(), get_agent(), _ordered_calls(), _with_new_alerts() (+30 more)

### Community 6 - "Cookie khách và đăng nhập"
Cohesion: 0.07
Nodes (19): login(), logout(), register(), ensure_guest(), parse_guest(), read_guest(), sign_guest(), _signature() (+11 more)

### Community 7 - "Form và bộ lọc giao diện"
Cohesion: 0.11
Nodes (32): Alerts, AlertsPanel(), STATUS_ITEMS, metadata, Page(), CITY_ITEMS, HospitalsView(), FIELDS (+24 more)

### Community 8 - "Định dạng, thẻ lịch hẹn, khối chat"
Cohesion: 0.10
Nodes (35): BlockView(), Note(), UrgentAlert(), BookingCard(), BookingSummary(), PrepChecklist(), SlotPicker(), CompareTable() (+27 more)

### Community 9 - "Fixture test và khởi tạo app"
Cohesion: 0.07
Nodes (24): health(), _message(), validation_error(), agent_with(), _make(), catalog(), check_test_url(), client() (+16 more)

### Community 10 - "Kế hoạch 1 và 3"
Cohesion: 0.08
Nodes (36): app.auth (JWT cookie, current_user, require_role), cancel_booking, services.catalog (search_packages, compare_packages), create_booking (SELECT FOR UPDATE, price snapshot), 7 business models (User, Hospital, Package, ServiceItem, PackageItem, TimeSlot, Booking), Ke hoach 1: Khoi tao du an + nen backend, list_available_slots, prep_checklist (+28 more)

### Community 11 - "Tools tra cứu gói"
Cohesion: 0.08
Nodes (14): check_symptoms(), compare_packages(), _error(), get_available_slots(), get_package_details(), get_prep_checklist(), _json(), list_hospitals() (+6 more)

### Community 12 - "Mô hình hội thoại và cảnh báo"
Cohesion: 0.11
Nodes (35): require_role(), _enum(), User, GET /api/consultant/alerts, GET /api/consultant/conversations/{id}, GET /api/conversations/{id}, Migration agent_tables, models.Alert (+27 more)

### Community 13 - "Cấu hình, auth, chat model"
Cohesion: 0.08
Nodes (14): get_chat_model(), clear_auth_cookie(), create_access_token(), current_user(), optional_user(), set_auth_cookie(), get_settings(), main() (+6 more)

### Community 14 - "Trang tư vấn viên và xác nhận đặt lịch"
Cohesion: 0.13
Nodes (24): metadata, Page(), ConsultantView(), STATUS_ITEMS, useAssistant(), ChatPanel(), BookingConfirm(), InlineLogin() (+16 more)

### Community 15 - "Kế hoạch 2, 5, 6"
Cohesion: 0.07
Nodes (27): Kế hoạch 2: Lõi an toàn, FORBIDDEN_PHRASES (diagnosis/prescription ban), normalize_vi (textnorm), output_guard module (check, find_amounts, find_package_codes), pii.redact, red_flags module (detect, evaluate_codes, worst), red_flags.yaml rules, Kế hoạch 5: Trợ lý AI trên giao diện (+19 more)

### Community 16 - "Test API chat"
Cohesion: 0.17
Nodes (28): _booking_call(), limit(), new_conv(), say(), test_abandoned_booking_note_only_on_booking_call(), test_alert_saved_when_llm_fails(), test_all_guests_cap(), test_bad_page_context_rejected() (+20 more)

### Community 17 - "Test đồ thị agent"
Cohesion: 0.17
Nodes (23): ai_tool(), FakeToolModel, run(), test_booking_interrupt_and_resume(), test_emergency_carries_to_next_turn(), test_emergency_from_tool_skips_other_calls(), test_emergency_skips_llm(), test_guard_keeps_message_id_and_hides_system_note() (+15 more)

### Community 18 - "Kế hoạch 4 và node đồ thị"
Cohesion: 0.12
Nodes (25): Kế hoạch 4: Trợ lý AI ở backend (LangGraph + Gemini), Bộ hội thoại mẫu conversations.yaml, checkpoint.get_checkpointer(), checkpoint.make_checkpointer(), graph.build_graph(), graph.turn_input(), LangGraph, Node agent (+17 more)

### Community 19 - "Tools và API gói khám"
Cohesion: 0.12
Nodes (15): _brief(), compare_packages(), package_detail(), package_slots(), search_packages(), PackageDetailOut, PackageSummary, SlotOut (+7 more)

### Community 20 - "Schema và router API"
Cohesion: 0.12
Nodes (13): conversation(), hospital_detail(), list_hospitals(), get_db(), ConfirmIn, ConversationOut, HospitalDetailOut, HospitalOut (+5 more)

### Community 21 - "Seed dữ liệu và test auth"
Cohesion: 0.10
Nodes (12): verify_password(), _load(), main(), seed_catalog(), seed_rag(), seed_users(), _upsert(), test_register_sets_httponly_cookie_and_customer_role() (+4 more)

### Community 22 - "Gọi API phía frontend"
Cohesion: 0.11
Nodes (19): confirm(), cancel(), resolve(), cancel(), inter, metadata, Auth, AuthContext (+11 more)

### Community 23 - "Logic và provider trợ lý"
Cohesion: 0.14
Nodes (24): Assistant, AssistantContext, AssistantProvider(), errorOf(), Stale, Turn, ASK_KEY, BLOCK_TYPES (+16 more)

### Community 24 - "Mô hình DB và migration"
Cohesion: 0.12
Nodes (13): run_migrations_offline(), run_migrations_online(), _url(), upgrade(), downgrade(), upgrade(), Base, ChatMessage (+5 more)

### Community 25 - "Bộ dò cờ đỏ"
Cohesion: 0.13
Nodes (17): _clause_before(), Grammar, _grammar(), single_words(), _list_goes_on(), _load(), _negated(), Pattern (+9 more)

### Community 26 - "Danh mục gói khám"
Cohesion: 0.17
Nodes (16): Hospital, Package, ChecklistItem, CompareOut, CompareRow, _active_packages(), CatalogError, compare_packages() (+8 more)

### Community 27 - "Luật cờ đỏ YAML"
Cohesion: 0.08
Nodes (23): accented_negations, exact, except, phrases, exact, except, not_after, phrases (+15 more)

### Community 28 - "Form đăng nhập dùng chung"
Cohesion: 0.17
Nodes (15): metadata, Page(), LoginView(), metadata, Page(), RegisterView(), Field(), invalid() (+7 more)

### Community 29 - "Test cờ đỏ"
Cohesion: 0.19
Nodes (17): detect(), _strip_marks(), test_bad_yaml_is_rejected(), test_corpus_detected(), test_corpus_no_false_alarm(), test_corpus_unaccented(), test_emergency_detected(), test_every_yaml_phrase_matches_itself() (+9 more)

### Community 30 - "Cấu hình shadcn"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 31 - "Cấu hình backend và spike Gemini"
Cohesion: 0.12
Nodes (3): Settings, Intake, test_rejects_placeholder_or_short_secrets()

### Community 32 - "Giới hạn đăng nhập sai"
Cohesion: 0.19
Nodes (8): LoginLimiter, login(), test_limiter_blocks_after_max_failures_then_expires(), test_limiter_reset_clears_failures(), test_lock_ignores_email_case(), test_success_resets_failures(), test_too_many_wrong_passwords_returns_429(), test_unknown_email_also_counted()

### Community 33 - "Cấu hình TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 34 - "Chuẩn hóa tiếng Việt và PII"
Cohesion: 0.18
Nodes (7): _flags(), _marks_optional(), _name_end(), _redact_names(), has_vi_marks(), normalize_vi(), slug_vi()

### Community 35 - "Test DB và API"
Cohesion: 0.13
Nodes (4): test_agent_tables_and_vector_extension(), test_conversation_needs_an_owner(), test_far_dates_rejected(), test_non_duplicate_integrity_error_not_masked()

### Community 36 - "RAG tài liệu chuẩn bị"
Cohesion: 0.20
Nodes (7): Chunk, chunk_markdown(), search_prep_docs(), seed_prep_docs(), test_chunk_markdown_by_heading(), test_chunk_markdown_skips_empty_intro(), test_seed_and_search()

### Community 37 - "Câu mẫu cờ đỏ"
Cohesion: 0.12
Nodes (16): co_giat, dau_bung_du_doi, dau_keo_dai, dau_nguc, dot_quy, ho_keo_dai, kho_tho, khoi_u (+8 more)

### Community 38 - "Docker Compose Postgres"
Cohesion: 0.12
Nodes (16): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+8 more)

### Community 39 - "Header và Sheet"
Cohesion: 0.22
Nodes (11): ActiveNavLinks(), initial(), NavItem, NavLinks(), SiteHeader(), Sheet(), SheetContent(), SheetOverlay() (+3 more)

### Community 40 - "Phụ thuộc dev frontend"
Cohesion: 0.16
Nodes (16): devDependencies, tailwindcss@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.5, @types/react@^19, @types/react-dom@^19, typescript@^5, name (+8 more)

### Community 41 - "Phụ thuộc frontend"
Cohesion: 0.12
Nodes (15): frontend/AGENTS.md (nextjs-agent-rules), dependencies, @base-ui/react@^1.9.0, cn@^0.5.2, date-fns@^4.4.0, lucide-react@^1.77.0, next@16.4.6, react@19.3.0 (+7 more)

### Community 42 - "Tài liệu chuẩn bị (RAG)"
Cohesion: 0.15
Nodes (14): Chuẩn bị khám phụ khoa, 48 giờ trước khám: không quan hệ, thụt rửa, đặt thuốc âm đạo, Tránh kỳ kinh, khám sau sạch kinh 3-5 ngày, Chuẩn bị cho ngày khám, Đến sớm 15 phút, nghỉ ngơi, tránh rượu bia hôm trước, Giấy tờ cần mang (CCCD, thẻ BHYT, kết quả cũ, danh sách thuốc), Nhịn ăn và lấy máu xét nghiệm, Khi nhịn ăn: được uống nước lọc, không cà phê/trà/sữa/rượu bia (+6 more)

### Community 43 - "Test bộ chấm eval"
Cohesion: 0.25
Nodes (9): Pacer, tomorrow_at(), booking_call(), run(), test_amount_checks(), test_mentions_any_on_final_answer(), test_on_pending_approve_books_then_cleans_up(), test_on_pending_ignore_moves_to_next_turn() (+1 more)

### Community 44 - "Trang chủ"
Cohesion: 0.18
Nodes (12): Arrow(), Check(), css(), Home(), HOSPITALS, KIT, metadata, PRICES (+4 more)

### Community 45 - "Test che PII"
Cohesion: 0.28
Nodes (7): redact(), test_decomposed_accents_are_redacted(), test_keeps_non_pii(), test_long_text_is_fast(), test_redact_never_hides_red_flags(), test_redacts(), test_redacts_several_in_one_message()

### Community 46 - "Test danh mục"
Cohesion: 0.18
Nodes (3): test_city_filter_common_spellings(), test_city_filter_ignores_accents_and_case(), test_compare_errors()

### Community 47 - "Thiết kế trợ lý trong spec"
Cohesion: 0.22
Nodes (11): Tools của agent (search_packages, create_booking, search_prep_docs, ...), create_booking với interrupt() chờ xác nhận, PostgresSaver checkpointer (thread_id = conversations.id), Giao diện tư vấn viên (tab lịch hẹn, cảnh báo cờ đỏ, đọc hội thoại), Bộ hội thoại eval (run_eval.py, 28 kịch bản), Trợ lý AI LangGraph (safety_check, agent, tools, output_guard), output_guard (kiểm mã, giá, chẩn đoán, disclaimer), Kết quả Giai đoạn 0 và eval (Flash-Lite đạt 28/28) (+3 more)

### Community 48 - "Bộ chấm eval"
Cohesion: 0.20
Nodes (6): message_text(), _check_pending_time(), _remove_bookings(), run_scenario(), collect(), test_message_text_handles_gemini_parts()

### Community 49 - "Khung chat nổi"
Cohesion: 0.29
Nodes (10): AssistantWidget(), useMediaQuery(), WelcomeMessage(), SheetDescription(), isLinkClick(), shouldAutoOpen(), SUGGESTIONS, takeAsk() (+2 more)

### Community 50 - "Checkpoint Postgres"
Cohesion: 0.24
Nodes (4): get_checkpointer(), make_checkpointer(), psycopg_url(), test_psycopg_url()

### Community 51 - "Trợ lý trên trang chủ"
Cohesion: 0.31
Nodes (10): HomeAskAssistant(), onSubmit(), HomeAssistantLauncher(), dismiss(), suggestionHref(), ASK_PAGE, AUTO_OPEN_DELAY_MS, markSeen() (+2 more)

### Community 52 - "Layout app và khung đăng nhập"
Cohesion: 0.31
Nodes (6): AppLayout(), viewport, AuthShell(), POINTS, BrandLink(), BrandMark()

### Community 53 - "Mức cờ đỏ"
Cohesion: 0.28
Nodes (7): evaluate_codes(), Hit, worst(), test_evaluate_codes_and_symptom_codes(), test_worst_accepts_severities(), Node safety_check, test_graph.test_emergency_skips_llm()

### Community 54 - "Danh sách tin nhắn"
Cohesion: 0.31
Nodes (5): slots, MessageList(), ChatMessage, isKnownBlock(), richText()

### Community 56 - "Script frontend"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, Frontend README (Next.js bootstrapped with create-next-app), Deploy on Vercel (+1 more)

### Community 58 - "Ghi chú CLAUDE.md"
Cohesion: 0.29
Nodes (6): CLAUDE.md (ghi chú dự án MediFlow-AI), Đồ thị tri thức graphify-out, Bảng 6 kế hoạch triển khai (plan 1-6), Chạy và test (Docker, uv, 127.0.0.1), Deploy Vercel + Render + Neon, Các giai đoạn triển khai 0-6

### Community 59 - "Kiến trúc và quy tắc đặt lịch"
Cohesion: 0.29
Nodes (6): API FastAPI dưới /api, Kiến trúc Next.js + FastAPI + LangGraph + Postgres/pgvector, Quy tắc đặt lịch (SELECT FOR UPDATE, giờ UTC), Mô hình DB (users, hospitals, packages, bookings, conversations, alerts, prep_chunks), Dữ liệu mô phỏng: bệnh viện Alpha/Beta/Gamma và gói mẫu, services/ dùng chung cho API và tools của agent

### Community 60 - "Vitest và React DOM"
Cohesion: 0.29
Nodes (5): slots, react-dom@19.3.0, vitest@^5.1.1, react-dom, vitest

### Community 61 - "Trợ lý nổi trong spec"
Cohesion: 0.33
Nodes (6): Cấu trúc frontend (route group (app), trang chủ taste-skill), Tự mở panel lần đầu (cờ assistant_seen, lời chào viết sẵn), Trợ lý nổi trên mọi trang (panel chat, khối giao diện), Khách chưa đăng nhập: guest_id và giới hạn quota, page_context (ngữ cảnh trang đang xem), Phân quyền khách hàng / tư vấn viên và auth JWT cookie

### Community 62 - "ESLint"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.6, eslint, eslint-config-next

### Community 63 - "Chuẩn bị siêu âm"
Cohesion: 0.40
Nodes (5): Nhịn ăn 8-10 tiếng cho xét nghiệm đường huyết và mỡ máu, Chuẩn bị siêu âm, Siêu âm ổ bụng: nhịn ăn khoảng 6 tiếng, Siêu âm vùng chậu: uống 500 ml nước, nhịn tiểu, Siêu âm tuyến giáp và tuyến vú: không cần nhịn ăn

### Community 67 - "README"
Cohesion: 0.67
Nodes (3): MediFlow-AI README, Local run steps (docker, uv, alembic, seed, npm), Setup on another machine (backend/.env recreation)

## Knowledge Gaps
- **37 isolated node(s):** `lib/assistant.ts (pure logic)`, `InlineLogin (LoginForm/RegisterForm compact)`, `resolveConversation`, `usePageContext`, `FORBIDDEN_PHRASES (diagnosis/prescription ban)` (+32 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 501 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Spec thiết kế MediFlow-AI (phần Cơ bản VMEC-15)` connect `Kế hoạch 4 và node đồ thị` to `Ghi chú CLAUDE.md`, `README`, `Thiết kế trợ lý trong spec`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **What connects `lib/assistant.ts (pure logic)`, `InlineLogin (LoginForm/RegisterForm compact)`, `resolveConversation` to the rest of the system?**
  _37 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Đặt và hủy lịch hẹn` be split into smaller, more focused modules?**
  _Cohesion score 0.05049088359046283 - nodes in this community are weakly interconnected._
- **Why does `Nền tảng đặt lịch gói khám nhiều bệnh viện có trợ lý AI` connect `Thiết kế trợ lý trong spec` to `Kế hoạch 4 và node đồ thị`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Trang app và trạng thái tải` be split into smaller, more focused modules?**
  _Cohesion score 0.12347354138398914 - nodes in this community are weakly interconnected._
- **Should `Output guard và test` be split into smaller, more focused modules?**
  _Cohesion score 0.062003968253968256 - nodes in this community are weakly interconnected._
- **Should `Luồng gửi tin và xác nhận` be split into smaller, more focused modules?**
  _Cohesion score 0.07978142076502732 - nodes in this community are weakly interconnected._