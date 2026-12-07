# Graph Report - MediFlow-AI  (2026-12-08)

## Corpus Check
- 66 files · ~126,572 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2057 nodes · 5544 edges · 91 communities (80 shown, 11 thin omitted)
- Extraction: 93% EXTRACTED · 7% INFERRED · 0% AMBIGUOUS · INFERRED: 364 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- API chat và nút agent
- Test API chat
- Kiến trúc tổng thể
- Trang so sánh và cảnh báo
- Thẻ khối trong chat
- Trang đăng nhập và hủy lịch
- Output guard
- API đăng nhập và khách
- Ghi chú dự án và Medi
- Eval hội thoại Gemini
- Kế hoạch 1 và 3
- Tools tra cứu gói
- Test tools agent
- Phân quyền và API hội thoại
- Mô hình DB và seed
- Test MediIntro và SlotPicker
- Test đồ thị agent
- Test output guard
- Lệnh đặt khám nhanh
- AssistantProvider
- Dịch vụ danh mục gói
- Cấu hình, LLM và eval
- Cờ đỏ và mức nặng
- Đồ thị LangGraph
- Seed người dùng và test auth
- Lỗi lệnh nhanh và test
- Pacer eval và giờ xác nhận
- Form và bộ lọc giao diện
- Header, nút và Sheet
- Fixture test backend
- API bệnh viện và gói
- Schema API
- Script smoke
- Vòng đời checkpoint
- Ngữ pháp phủ định
- Trang chủ
- Khung chat nổi
- Trang tư vấn viên
- API tư vấn viên
- API đặt lịch
- Luật cờ đỏ YAML
- Cấu hình shadcn
- Bước 1 QuickStart
- Lịch của tôi và MediIntro
- Test AssistantWidget
- Migration Alembic
- Cấu hình TypeScript
- Test smoke
- Test đặt lịch
- Test prompt
- Danh sách tin nhắn
- Test cấu hình backend
- Câu mẫu cờ đỏ
- Docker Compose Postgres
- Khởi tạo app FastAPI
- Test AskMediBar
- Chống đặt trùng
- Tài liệu chuẩn bị (RAG)
- Script seed và RAG
- Phụ thuộc frontend
- RAG và state agent
- Test lỗi 422
- Kế hoạch 2: lõi an toàn
- Phụ thuộc dev frontend
- Che PII
- Hàm phụ của đồ thị agent
- Kế hoạch 5 và 6
- Script frontend
- API gói khám
- Giới hạn đăng nhập sai
- Dịch vụ khung giờ
- Spike Gemini
- Model giả cho test
- QuickProgress
- Phụ thuộc test frontend
- Định dạng và so sánh gói
- Script medi-css
- Logic trợ lý frontend
- Trang đặt lịch
- ESLint
- Chuẩn bị khám phụ khoa
- Icon file
- Icon globe
- Logo Next.js
- Logo Vercel
- Icon cửa sổ
- Dự án backend

## God Nodes (most connected - your core abstractions)
1. `react` - 53 edges
2. `new_conv()` - 49 edges
3. `PageSkeleton()` - 44 edges
4. `Booking` - 43 edges
5. `get_settings()` - 39 edges
6. `next` - 39 edges
7. `User` - 36 edges
8. `say()` - 36 edges
9. `lucide-react` - 34 edges
10. `check()` - 33 edges

## Surprising Connections (you probably didn't know these)
- `Tool create_booking` --semantically_similar_to--> `book()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/bookings.py
- `Tool compare_packages` --semantically_similar_to--> `compare_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `Tool search_packages` --semantically_similar_to--> `search_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `Node safety_check` --references--> `Hit`  [INFERRED]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/safety/red_flags.py
- `guest.sign_guest()` --references--> `Settings`  [INFERRED]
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
- **Assistant safety layers enforcing the prohibitions** — docs_superpowers_specs_2026_11_21_mediflow_ai_design_safety_check, docs_superpowers_specs_2026_11_21_mediflow_ai_design_red_flags_yaml, docs_superpowers_specs_2026_11_21_mediflow_ai_design_check_symptoms_tool, docs_superpowers_specs_2026_11_21_mediflow_ai_design_urgent_response, docs_superpowers_specs_2026_11_21_mediflow_ai_design_pii_masking, docs_superpowers_specs_2026_11_21_mediflow_ai_design_output_guard, docs_superpowers_specs_2026_11_21_mediflow_ai_design_disclaimer [INFERRED 0.85]
- **Booking with explicit user confirmation (form and agent)** — docs_superpowers_specs_2026_11_21_mediflow_ai_design_create_booking_tool, docs_superpowers_specs_2026_11_21_mediflow_ai_design_postgres_saver, docs_superpowers_specs_2026_11_21_mediflow_ai_design_confirm_endpoint, docs_superpowers_specs_2026_11_21_mediflow_ai_design_shared_services, docs_superpowers_specs_2026_11_21_mediflow_ai_design_booking_rules, docs_superpowers_specs_2026_11_21_mediflow_ai_design_bookings_table [INFERRED 0.85]
- **Kho tài liệu chuẩn bị khám cho RAG** — backend_data_prep_docs_kham_phu_khoa, backend_data_prep_docs_ngay_kham, backend_data_prep_docs_nhin_an_va_lay_mau, backend_data_prep_docs_sieu_am, backend_data_prep_docs_x_quang [INFERRED 0.85]
- **Luồng lệnh đặt khám nhanh: schema - service - run_quick - checkpoint** — docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_quick_schemas, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_quick_service, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_run_quick, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_chat_message_source [EXTRACTED 1.00]
- **Giao diện Medi: avatar, intro, ô Hỏi Medi, nút 3 bước, trang chủ Shadow DOM** — docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_medi_avatar_intro, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_quick_ui_components, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_ask_medi_bar_widget, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_home_medi_shadow [EXTRACTED 1.00]

## Communities (91 total, 11 thin omitted)

### Community 0 - "API chat và nút agent"
Cohesion: 0.08
Nodes (38): finish_blocks(), me(), confirm(), create(), get(), _guest(), quick(), _raise() (+30 more)

### Community 1 - "Test API chat"
Cohesion: 0.07
Nodes (57): ChatMessage, ai_tool(), _booking_call(), _BrokenAgent, limit(), new_conv(), say(), test_abandoned_booking_note_only_on_booking_call() (+49 more)

### Community 2 - "Kiến trúc tổng thể"
Cohesion: 0.05
Nodes (64): LangGraph agent graph, agent node (LLM + tools), Agent state (messages, user_context, page_context, red_flag, turn_blocks), alerts table, Overall architecture (Next.js → FastAPI → Postgres/pgvector), Assistant auto-open on first visit (assistant_seen), Floating assistant panel, Auth: argon2 password hashing + JWT httpOnly cookie (+56 more)

### Community 3 - "Trang so sánh và cảnh báo"
Cohesion: 0.11
Nodes (39): metadata, Page(), CompareView(), AlertsPanel(), metadata, Page(), ConversationView(), metadata (+31 more)

### Community 4 - "Thẻ khối trong chat"
Cohesion: 0.11
Nodes (36): QuickConfirmCard(), UrgentAlert(), BookingCard(), BookingSummary(), PrepChecklist(), SlotPicker(), Button(), buttonVariants (+28 more)

### Community 5 - "Trang đăng nhập và hủy lịch"
Cohesion: 0.08
Nodes (31): cancel(), resolve(), cancel(), metadata, Page(), LoginView(), metadata, Page() (+23 more)

### Community 6 - "Output guard"
Cohesion: 0.09
Nodes (23): _after_last_connector(), _amount_patterns(), _contains(), _decimal(), _forbidden_sentences(), _grammar(), alt(), form() (+15 more)

### Community 7 - "API đăng nhập và khách"
Cohesion: 0.08
Nodes (18): login(), logout(), register(), ensure_guest(), parse_guest(), read_guest(), sign_guest(), _signature() (+10 more)

### Community 8 - "Ghi chú dự án và Medi"
Cohesion: 0.06
Nodes (36): Đồ thị tri thức graphify-out, Bảng trạng thái 7 kế hoạch, Production: Vercel - Render - Neon, Chạy và test (Docker, uv, 127.0.0.1, Next.js 16), AskMediBar và AssistantWidget viết lại, ChatMessage.source (chat|quick) và quota theo source, booking.check_slot và textnorm.vn_label (refactor từ tools), AgentState.emergency_cleared và quick_gate (+28 more)

### Community 9 - "Eval hội thoại Gemini"
Cohesion: 0.10
Nodes (33): Kế hoạch 4: Trợ lý AI ở backend (LangGraph + Gemini), Bộ hội thoại mẫu conversations.yaml, checkpoint.get_checkpointer(), checkpoint.make_checkpointer(), fakes.FakeToolModel, Google Gemini, graph.build_graph(), graph.get_agent() (+25 more)

### Community 10 - "Kế hoạch 1 và 3"
Cohesion: 0.08
Nodes (36): app.auth (JWT cookie, current_user, require_role), cancel_booking, services.catalog (search_packages, compare_packages), create_booking (SELECT FOR UPDATE, price snapshot), 7 business models (User, Hospital, Package, ServiceItem, PackageItem, TimeSlot, Booking), Ke hoach 1: Khoi tao du an + nen backend, list_available_slots, prep_checklist (+28 more)

### Community 11 - "Tools tra cứu gói"
Cohesion: 0.10
Nodes (18): _brief(), check_symptoms(), compare_packages(), _error(), get_available_slots(), get_package_details(), get_prep_checklist(), _json() (+10 more)

### Community 12 - "Test tools agent"
Cohesion: 0.09
Nodes (24): message_text(), Chunk, chunk_markdown(), search_prep_docs(), seed_prep_docs(), execute_tool_call(), test_chunk_markdown_by_heading(), test_chunk_markdown_skips_empty_intro() (+16 more)

### Community 13 - "Phân quyền và API hội thoại"
Cohesion: 0.10
Nodes (35): require_role(), _enum(), GET /api/consultant/alerts, GET /api/consultant/conversations/{id}, GET /api/conversations/{id}, Migration agent_tables, models.Alert, models.ChatMessage (+27 more)

### Community 14 - "Mô hình DB và seed"
Cohesion: 0.10
Nodes (13): Base, Hospital, _pk(), PrepChunk, ServiceItem, main(), topup(), test_seed_rag_skipped_without_key() (+5 more)

### Community 15 - "Test MediIntro và SlotPicker"
Cohesion: 0.09
Nodes (20): click(), flush(), press(), render(), slots, a, auth, flush() (+12 more)

### Community 16 - "Test đồ thị agent"
Cohesion: 0.12
Nodes (26): turn_input(), run(), test_booking_interrupt_and_resume(), test_emergency_carries_to_next_turn(), test_emergency_from_tool_resets_clearance(), test_emergency_from_tool_skips_other_calls(), test_emergency_skips_llm(), test_guard_falls_back_when_only_data_line() (+18 more)

### Community 17 - "Test output guard"
Cohesion: 0.14
Nodes (27): check(), find_amounts(), find_package_codes(), _seed_guard_args(), test_allowed_medical_wording(), test_code_check_needs_brackets_or_known_hospital(), test_compound_amounts(), test_find_amounts() (+19 more)

### Community 18 - "Lệnh đặt khám nhanh"
Cohesion: 0.18
Nodes (18): QuickBook, QuickPickSlot, QuickSearch, QuickSlots, SlotOut, checkpoint_messages(), _criteria(), describe() (+10 more)

### Community 19 - "AssistantProvider"
Cohesion: 0.10
Nodes (25): Assistant, AssistantContext, AssistantProvider(), errorOf(), Stale, { apiMock, auth }, PENDING, Probe() (+17 more)

### Community 20 - "Dịch vụ danh mục gói"
Cohesion: 0.11
Nodes (15): Package, ChecklistItem, _active_packages(), compare_packages(), get_package(), search_packages(), prep_checklist(), test_age_range_keeps_packages_overlapping_the_group() (+7 more)

### Community 21 - "Cấu hình, LLM và eval"
Cohesion: 0.11
Nodes (13): run_migrations_offline(), run_migrations_online(), _url(), get_chat_model(), get_embeddings(), get_settings(), fresh_model_cache(), test_chat_model_has_timeout_and_few_retries() (+5 more)

### Community 22 - "Cờ đỏ và mức nặng"
Cohesion: 0.14
Nodes (23): detect(), evaluate_codes(), Hit, worst(), test_redact_never_hides_red_flags(), _strip_marks(), test_bad_yaml_is_rejected(), test_corpus_detected() (+15 more)

### Community 23 - "Đồ thị LangGraph"
Cohesion: 0.11
Nodes (13): build_graph(), agent(), prompt(), safety_check(), tools(), _customer_texts(), get_agent(), _ordered_calls() (+5 more)

### Community 24 - "Seed người dùng và test auth"
Cohesion: 0.11
Nodes (11): clear_auth_cookie(), create_access_token(), current_user(), optional_user(), set_auth_cookie(), verify_password(), User, seed_users() (+3 more)

### Community 25 - "Lỗi lệnh nhanh và test"
Cohesion: 0.16
Nodes (25): QuickError, today_vn(), test_date_from_is_vietnam_local_day(), codes(), run(), search(), test_book_creates_assistant_booking(), test_book_twice_reports_duplicate() (+17 more)

### Community 26 - "Pacer eval và giờ xác nhận"
Cohesion: 0.12
Nodes (16): _check_pending_time(), main(), Pacer, RawReplies, run_scenario(), booking_call(), run(), test_amount_checks() (+8 more)

### Community 27 - "Form và bộ lọc giao diện"
Cohesion: 0.13
Nodes (19): Alerts, STATUS_ITEMS, FILTER_KEYS, FilterSelect(), Key, PRICE_MAX, SelectContent(), SelectItem() (+11 more)

### Community 28 - "Header, nút và Sheet"
Cohesion: 0.13
Nodes (18): AppLayout(), viewport, AuthShell(), POINTS, BrandLink(), BrandMark(), ActiveNavLinks(), initial() (+10 more)

### Community 29 - "Fixture test backend"
Cohesion: 0.15
Nodes (16): AgentContext, catalog(), client(), _client_for(), consultant_client(), ctx(), customer(), customer_client() (+8 more)

### Community 30 - "API bệnh viện và gói"
Cohesion: 0.11
Nodes (8): hospital_detail(), list_hospitals(), get_db(), CompareOut, CatalogError, get_hospital(), list_hospitals(), city_key()

### Community 31 - "Schema API"
Cohesion: 0.13
Nodes (14): BookingIn, CompareRow, ConfirmIn, HospitalDetailOut, HospitalOut, ItemOut, LoginIn, MessageIn (+6 more)

### Community 32 - "Script smoke"
Cohesion: 0.19
Nodes (15): _block(), _blocks(), _cancel_active(), check_booking(), check_chat(), check_health(), check_me(), check_packages() (+7 more)

### Community 33 - "Vòng đời checkpoint"
Cohesion: 0.12
Nodes (10): get_checkpointer(), make_checkpointer(), psycopg_url(), _Pool, _Saver, test_app_shutdown_closes_checkpointer(), test_checkpointer_survives_connections_closed_by_server(), test_close_checkpointer_closes_pool_when_created() (+2 more)

### Community 34 - "Ngữ pháp phủ định"
Cohesion: 0.13
Nodes (16): _clause_before(), Grammar, _grammar(), single_words(), _list_goes_on(), _load(), _negated(), Pattern (+8 more)

### Community 35 - "Trang chủ"
Cohesion: 0.13
Nodes (18): Arrow(), Check(), css(), Home(), HOSPITALS, KIT, metadata, PRICES (+10 more)

### Community 36 - "Khung chat nổi"
Cohesion: 0.20
Nodes (18): AskMediBar(), useAssistant(), AssistantWidget(), ChatPanel(), TitleLike, BookingConfirm(), InlineLogin(), MediAvatar() (+10 more)

### Community 37 - "Trang tư vấn viên"
Cohesion: 0.17
Nodes (16): STATUS_ITEMS, useAuth(), HospitalCard(), Badge(), badgeVariants, Tabs(), TabsContent(), TabsList() (+8 more)

### Community 38 - "API tư vấn viên"
Cohesion: 0.19
Nodes (9): alerts(), all_bookings(), cancel(), conversation(), resolve_alert(), Alert, AlertOut, ConsultantBookingOut (+1 more)

### Community 39 - "API đặt lịch"
Cohesion: 0.20
Nodes (12): create_booking(), book(), cancel(), checklist(), my_bookings(), raise_http(), BookingOut, BookingError (+4 more)

### Community 40 - "Luật cờ đỏ YAML"
Cohesion: 0.09
Nodes (21): accented_negations, exact, except, phrases, exact, except, not_after, phrases (+13 more)

### Community 41 - "Cấu hình shadcn"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 42 - "Bước 1 QuickStart"
Cohesion: 0.15
Nodes (19): Choice(), Group(), QuickStart(), AgeGroup, Gender, QuickCity, QuickPurpose, QuickRetry (+11 more)

### Community 43 - "Lịch của tôi và MediIntro"
Cohesion: 0.22
Nodes (15): metadata, Page(), BookingsView(), MediIntro(), STEPS, Dialog(), DialogContent(), DialogDescription() (+7 more)

### Community 44 - "Test AssistantWidget"
Cohesion: 0.14
Nodes (15): { apiMock, auth }, barInput(), button(), flush(), introDelayWith(), mount(), openChat(), PENDING (+7 more)

### Community 45 - "Migration Alembic"
Cohesion: 0.14
Nodes (8): upgrade(), upgrade(), downgrade(), upgrade(), check_test_url(), engine(), _test_url(), test_migration_creates_business_tables()

### Community 46 - "Cấu hình TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 47 - "Test smoke"
Cohesion: 0.18
Nodes (11): run_checks(), _break_book_turn(), _run_with_broken_book(), test_all_steps_pass_and_booking_is_cancelled(), test_no_free_slot_is_a_failure(), test_quick_booking_cancelled_when_book_request_raises(), test_quick_booking_cancelled_when_book_response_is_500(), test_quick_booking_cancelled_when_book_turn_fails_check() (+3 more)

### Community 48 - "Test đặt lịch"
Cohesion: 0.17
Nodes (11): book(), first_slot(), past_booking_id(), slots(), test_book_and_price_snapshot(), test_cancel_rules(), test_checklist(), test_consultant_filter_by_date_and_status() (+3 more)

### Community 49 - "Test prompt"
Cohesion: 0.21
Nodes (16): prompt(), test_always_answers_in_vietnamese(), test_corrects_wrong_price_from_customer(), test_medi_persona_requirements(), test_next_step_hint_only_after_tool_result(), test_no_red_flag_note_without_flag(), test_page_context(), test_page_context_looks_up_only_when_asked() (+8 more)

### Community 50 - "Danh sách tin nhắn"
Cohesion: 0.17
Nodes (14): BlockView(), Note(), button(), click(), flush(), PKG, queryButton(), render() (+6 more)

### Community 51 - "Test cấu hình backend"
Cohesion: 0.16
Nodes (7): Settings, test_agent_tables_and_vector_extension(), test_conversation_needs_an_owner(), test_refuses_test_db_equal_to_dev_db(), test_rejected_secret_is_not_printed_in_error(), test_rejects_placeholder_or_short_secrets(), test_rejects_values_outside_lists()

### Community 52 - "Câu mẫu cờ đỏ"
Cohesion: 0.12
Nodes (16): co_giat, dau_bung_du_doi, dau_keo_dai, dau_nguc, dot_quy, ho_keo_dai, kho_tho, khoi_u (+8 more)

### Community 53 - "Docker Compose Postgres"
Cohesion: 0.12
Nodes (16): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+8 more)

### Community 54 - "Khởi tạo app FastAPI"
Cohesion: 0.14
Nodes (5): close_checkpointer(), health(), lifespan(), _message(), validation_error()

### Community 55 - "Test AskMediBar"
Cohesion: 0.16
Nodes (10): a, flush(), media, renderBar(), setValue(), submit(), type(), ASK_HINT_MS (+2 more)

### Community 56 - "Chống đặt trùng"
Cohesion: 0.30
Nodes (13): Booking, TimeSlot, cancel_booking(), create_booking(), _lock(), _remove_bookings(), test_booking_rejections(), test_cancel_booking_reads_fresh_status_under_lock() (+5 more)

### Community 57 - "Tài liệu chuẩn bị (RAG)"
Cohesion: 0.13
Nodes (15): Chuẩn bị cho ngày khám, Đến sớm 15 phút, nghỉ ngơi, tránh rượu bia hôm trước, Giấy tờ cần mang (CCCD, thẻ BHYT, kết quả cũ, danh sách thuốc), Nhịn ăn và lấy máu xét nghiệm, Khi nhịn ăn: được uống nước lọc, không cà phê/trà/sữa/rượu bia, Nhịn ăn 8-10 tiếng cho xét nghiệm đường huyết và mỡ máu, Đang dùng thuốc: hỏi bác sĩ điều trị, không tự ngừng, Chuẩn bị siêu âm (+7 more)

### Community 58 - "Script seed và RAG"
Cohesion: 0.17
Nodes (8): _load(), main(), seed_catalog(), seed_rag(), seed_slots(), _upsert(), rag.seed_prep_docs(), Tài liệu chuẩn bị prep_docs

### Community 59 - "Phụ thuộc frontend"
Cohesion: 0.13
Nodes (14): frontend/AGENTS.md (nextjs-agent-rules), dependencies, @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.5.2, date-fns@^4.4.0, lucide-react@^1.77.0, next@16.4.6 (+6 more)

### Community 60 - "RAG và state agent"
Cohesion: 0.18
Nodes (5): state.AgentContext, test_tools.test_tools_hide_ctx_from_llm(), Tool search_prep_docs, tools.execute_tool_call(), tools.TOOLS

### Community 61 - "Test lỗi 422"
Cohesion: 0.15
Nodes (4): tomorrow_at(), test_far_dates_rejected(), test_non_duplicate_integrity_error_not_masked(), test_full_slot_not_listed()

### Community 62 - "Kế hoạch 2: lõi an toàn"
Cohesion: 0.18
Nodes (11): Kế hoạch 2: Lõi an toàn, FORBIDDEN_PHRASES (diagnosis/prescription ban), normalize_vi (textnorm), output_guard module (check, find_amounts, find_package_codes), pii.redact, red_flags module (detect, evaluate_codes, worst), red_flags.yaml rules, BlockView (+3 more)

### Community 63 - "Phụ thuộc dev frontend"
Cohesion: 0.14
Nodes (14): devDependencies, @tailwindcss/cli@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.5, @types/react@^19, @types/react-dom@^19, typescript@^5, vitest@^5.1.1 (+6 more)

### Community 64 - "Che PII"
Cohesion: 0.24
Nodes (7): _flags(), redact(), test_decomposed_accents_are_redacted(), test_keeps_non_pii(), test_long_text_is_fast(), test_redacts(), test_redacts_several_in_one_message()

### Community 65 - "Hàm phụ của đồ thị agent"
Cohesion: 0.21
Nodes (7): output_guard(), flag_of(), guard_kwargs(), pending_reply(), strip_data_lines(), test_pending_reply_strips_echoed_data_line(), test_strip_data_lines_removes_echoed_quick_data()

### Community 66 - "Kế hoạch 5 và 6"
Cohesion: 0.21
Nodes (9): Kế hoạch 5: Trợ lý AI trên giao diện, AssistantWidget, shouldAutoOpen / safeStorage, Kế hoạch 6: Deploy lên cloud, backend/Dockerfile, Neon Postgres + pgvector, Render Web Service (backend), PageSkeleton slow-start hint (+1 more)

### Community 67 - "Script frontend"
Cohesion: 0.17
Nodes (12): scripts, build, dev, lint, medi-css, prebuild, predev, start (+4 more)

### Community 68 - "API gói khám"
Cohesion: 0.22
Nodes (5): compare_packages(), package_detail(), package_slots(), within_a_year(), Tool compare_packages

### Community 69 - "Giới hạn đăng nhập sai"
Cohesion: 0.31
Nodes (3): LoginLimiter, test_limiter_blocks_after_max_failures_then_expires(), test_limiter_reset_clears_failures()

### Community 70 - "Dịch vụ khung giờ"
Cohesion: 0.36
Nodes (5): check_slot(), list_available_slots(), list_bookings(), _local_day_start(), _now()

### Community 71 - "Spike Gemini"
Cohesion: 0.22
Nodes (4): get_available_slots(), Intake, main(), search_packages()

### Community 72 - "Model giả cho test"
Cohesion: 0.20
Nodes (4): agent_with(), _make(), _make(), FakeToolModel

### Community 73 - "QuickProgress"
Cohesion: 0.29
Nodes (8): QuickProgress(), button(), click(), flush(), queryButton(), render(), USER, QUICK_STEPS

### Community 74 - "Phụ thuộc test frontend"
Cohesion: 0.20
Nodes (9): shadcn@^4.23.0, jsdom@^26.1.0, tailwindcss@4.3.3, name, private, version, jsdom, shadcn (+1 more)

### Community 75 - "Định dạng và so sánh gói"
Cohesion: 0.31
Nodes (7): CompareTable(), CATEGORY_ICON, CategoryIcon(), TAG_ICON, CompareData, byCategory(), CATEGORY_LABEL

### Community 79 - "Logic trợ lý frontend"
Cohesion: 0.33
Nodes (6): lib/assistant.ts (pure logic), AssistantProvider / useAssistant, BookingConfirm, InlineLogin (LoginForm/RegisterForm compact), resolveConversation, usePageContext

### Community 80 - "Trang đặt lịch"
Cohesion: 0.40
Nodes (5): metadata, Page(), BookView(), confirm(), shortWhen()

### Community 81 - "ESLint"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.6, eslint, eslint-config-next

### Community 82 - "Chuẩn bị khám phụ khoa"
Cohesion: 0.67
Nodes (3): Chuẩn bị khám phụ khoa, 48 giờ trước khám: không quan hệ, thụt rửa, đặt thuốc âm đạo, Tránh kỳ kinh, khám sau sạch kinh 3-5 ngày

## Knowledge Gaps
- **38 isolated node(s):** `mediflow-backend`, `compare_packages tool`, `get_package_details tool`, `get_prep_checklist tool`, `list_hospitals tool` (+33 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 591 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **11 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Plan 1 Task 7: Spike Gemini (tool call, JSON, embedding)` connect `Kế hoạch 1 và 3` to `Spike Gemini`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Are the 25 inferred relationships involving `Booking` (e.g. with `checklist()` and `BookingOut`) actually correct?**
  _`Booking` has 25 INFERRED edges - model-reasoned connections that need verification._
- **What connects `mediflow-backend`, `compare_packages tool`, `get_package_details tool` to the rest of the system?**
  _38 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `API chat và nút agent` be split into smaller, more focused modules?**
  _Cohesion score 0.0758714969241285 - nodes in this community are weakly interconnected._
- **Why does `Render Web Service (backend)` connect `Kế hoạch 5 và 6` to `Script smoke`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Test API chat` be split into smaller, more focused modules?**
  _Cohesion score 0.07438596491228071 - nodes in this community are weakly interconnected._
- **Should `Kiến trúc tổng thể` be split into smaller, more focused modules?**
  _Cohesion score 0.0539906103286385 - nodes in this community are weakly interconnected._