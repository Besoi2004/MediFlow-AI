# Graph Report - MediFlow-AI  (2026-12-12)

## Corpus Check
- 218 files · ~129,233 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 12, .example 2, .css 2)

## Summary
- 2011 nodes · 5688 edges · 84 communities (72 shown, 12 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 342 edges (avg confidence: 0.91)
- Token cost: 165,851 input · 0 output

## Community Hubs (Navigation)
- Test API chat
- Kiến trúc tổng thể
- Script smoke
- Đồ thị LangGraph
- Form và bộ lọc giao diện
- Ghi chú dự án và Medi
- Trang so sánh và cảnh báo
- API chat và nút agent
- Test đặt lịch
- Dịch vụ danh mục gói
- Test tools agent
- Eval hội thoại Gemini
- Cấu hình, LLM và eval
- Thẻ khối trong chat
- Test đồ thị agent
- Tools tra cứu gói
- Test output guard
- Lỗi lệnh nhanh và test
- Khung chat nổi
- AssistantProvider
- Giao diện mới và chuyển động
- AssistantProvider (2)
- Fixture test backend
- API đăng nhập và khách
- Output guard
- Cờ đỏ và mức nặng
- Test MediIntro và SlotPicker
- Lệnh đặt khám nhanh
- Spike Gemini
- Ngữ pháp phủ định
- API chat và nút agent (2)
- Vòng đời checkpoint
- Khởi tạo app FastAPI
- Schema API
- Che PII
- Form và bộ lọc giao diện (2)
- Seed người dùng và test auth
- Header, nút và Sheet
- Luật cờ đỏ YAML
- Khung chat nổi (2)
- API tư vấn viên
- Lỗi lệnh nhanh và test (2)
- Cấu hình shadcn
- Phụ thuộc dev frontend
- Test AssistantWidget
- Migration Alembic
- Test đặt lịch (2)
- Test AskMediBar
- Cấu hình TypeScript
- Dịch vụ danh mục gói (2)
- Test prompt
- Câu mẫu cờ đỏ
- Docker Compose Postgres
- Test MediIntro và SlotPicker (3)
- Định dạng và so sánh gói
- Khởi tạo app FastAPI (2)
- Seed người dùng và test auth (2)
- Tài liệu chuẩn bị (RAG)
- Trang chủ
- Phụ thuộc frontend
- Header, nút và Sheet (2)
- Lỗi lệnh nhanh và test (3)
- Danh sách tin nhắn
- Giới hạn đăng nhập sai
- Trang đăng nhập và hủy lịch
- QuickProgress
- Script frontend
- Script medi-css
- Khởi tạo app FastAPI (3)
- ESLint
- Icon file
- Kế hoạch 2: lõi an toàn
- API chat và nút agent (3)
- Chuẩn bị khám phụ khoa
- Giao diện mới và chuyển động (2)
- Kế hoạch 1 và 3
- Giao diện mới và chuyển động (2)
- Phụ thuộc frontend (2)
- Dự án backend

## God Nodes (most connected - your core abstractions)
1. `tomorrow_at()` - 56 edges
2. `react` - 55 edges
3. `new_conv()` - 49 edges
4. `Booking` - 46 edges
5. `today_vn()` - 45 edges
6. `PageSkeleton()` - 45 edges
7. `get_settings()` - 43 edges
8. `Button()` - 43 edges
9. `User` - 41 edges
10. `next` - 40 edges

## Surprising Connections (you probably didn't know these)
- `seed_slots()` --references--> `VN_TZ`  [EXTRACTED]
  backend/scripts/seed.py → docs/superpowers/plans/2026-11-21-plan-1-khoi-tao-va-backend.md
- `Package as the single shared ORM record for price, eligibility, tags and items` --rationale_for--> `Package`  [EXTRACTED]
  graphify-out/memory/query_20261121_134958_edf6de8f_why_does_package_connect_the_catalog_models_commun.md → backend/app/models.py
- `Query: how create_booking connects Package, TimeSlot and Booking` --references--> `Package`  [EXTRACTED]
  graphify-out/memory/query_20261121_135555_6d5ba0b5_how_does_create_booking_connect_package__timeslot.md → backend/app/models.py
- `Query: how create_booking connects Package, TimeSlot and Booking` --references--> `TimeSlot`  [EXTRACTED]
  graphify-out/memory/query_20261121_135555_6d5ba0b5_how_does_create_booking_connect_package__timeslot.md → backend/app/models.py
- `Kế hoạch 4 (agent) gọi các module an toàn` --references--> `check()`  [EXTRACTED]
  docs/superpowers/plans/2026-11-21-plan-2-loi-an-toan.md → backend/app/safety/output_guard.py

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Cụm giao diện trợ lý nổi** — docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_assistantprovider, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_assistantwidget, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_blockview, docs_superpowers_plans_2026_11_21_plan_5_tro_ly_tren_giao_dien_usepagecontext [EXTRACTED 1.00]
- **Kiến trúc deploy Neon + Render + Vercel** — docs_superpowers_plans_2026_11_21_plan_6_deploy_neon, docs_superpowers_plans_2026_11_21_plan_6_deploy_render, docs_superpowers_plans_2026_11_21_plan_6_deploy_vercel [EXTRACTED 1.00]
- **Các thành phần giao diện Medi (avatar, giới thiệu, ô Hỏi Medi, nút 3 bước, Shadow DOM)** — docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_mediavatar, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_mediintro, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_askmedibar, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_quickstart, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_runquick_provider, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_homemedi [EXTRACTED 1.00]
- **Hệ chuyển động CSS của trang app (token, lớp mf, giới hạn transform/opacity)** — docs_superpowers_specs_2026_12_12_giao_dien_moi_design_css_thuan_token, docs_superpowers_specs_2026_12_12_giao_dien_moi_design_token_chuyen_dong, docs_superpowers_specs_2026_12_12_giao_dien_moi_design_lop_mf, docs_superpowers_specs_2026_12_12_giao_dien_moi_design_chi_dong_transform_opacity [EXTRACTED 1.00]
- **Luồng lệnh đặt khám nhanh ở backend (API → run_quick → services/quick → checkpoint)** — docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_quick_api, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_run_quick, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_services_quick, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_quickcommand, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_chatmessage_source, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_checkpoint_du_lieu_dat_kham_nhanh, docs_superpowers_plans_2026_12_07_plan_7_medi_dat_kham_nhanh_emergency_cleared [EXTRACTED 1.00]
- **Luồng đặt/hủy lịch** — backend_app_services_booking_list_available_slots, backend_app_services_booking_create_booking, backend_app_services_booking_cancel_booking, backend_app_services_prep_prep_checklist [EXTRACTED 1.00]
- **Pipeline seed dữ liệu mô phỏng** — backend_scripts_seed_seed_catalog, backend_scripts_seed_seed_slots, backend_scripts_seed_seed_users [EXTRACTED 1.00]
- **Ba module lõi an toàn (cờ đỏ, PII, kiểm tra đầu ra)** — backend_app_safety_red_flags_detect, backend_app_safety_pii_redact, backend_app_safety_output_guard_check [EXTRACTED 1.00]
- **Pipeline trợ lý LangGraph an toàn** — docs_superpowers_plans_2026_11_21_plan_4_agent_langgraph_graph, docs_superpowers_plans_2026_11_21_plan_4_agent_red_flag_two_layer, docs_superpowers_plans_2026_11_21_plan_4_agent_output_guard_node, docs_superpowers_plans_2026_11_21_plan_4_agent_agent_tools [EXTRACTED 1.00]
- **Starter template SVG assets in frontend/public** — frontend_public_file, frontend_public_globe, frontend_public_next, frontend_public_vercel, frontend_public_window [INFERRED 0.75]
- **Giữ nguyên bộ kit trang chủ khi thêm chuyển động** — claude_home_taste_kit, docs_superpowers_specs_2026_12_12_dong_bo_giao_dien_design_scroll_driven_animation, docs_superpowers_specs_2026_12_12_dong_bo_giao_dien_design_out_of_scope, docs_superpowers_plans_2026_12_12_plan_9_dong_bo_giao_dien_home_reveal [INFERRED 0.85]
- **Luồng xử lý lỗi giao diện (api, 422, safeNext, ErrorState)** — docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_lib_api, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_vi_422_handler, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_lib_nav, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_pagestate [INFERRED 0.85]
- **Hệ chuyển động Kế hoạch 9 (keyframes app, Medi trượt, home-reveal, reduced-motion)** — docs_superpowers_plans_2026_12_12_plan_9_dong_bo_giao_dien_globals_keyframes, docs_superpowers_plans_2026_12_12_plan_9_dong_bo_giao_dien_medi_slide, docs_superpowers_plans_2026_12_12_plan_9_dong_bo_giao_dien_home_reveal, docs_superpowers_plans_2026_12_12_plan_9_dong_bo_giao_dien_motion_constraints [INFERRED 0.85]

## Communities (84 total, 12 thin omitted)

### Community 0 - "Test API chat"
Cohesion: 0.06
Nodes (81): ChatMessage, QuickError, tomorrow_at(), _booking_call(), _BrokenAgent, limit(), new_conv(), say() (+73 more)

### Community 1 - "Kiến trúc tổng thể"
Cohesion: 0.05
Nodes (65): LangGraph agent graph, agent node (LLM + tools), Agent state (messages, user_context, page_context, red_flag, turn_blocks), alerts table, Overall architecture (Next.js → FastAPI → Postgres/pgvector), Assistant auto-open on first visit (assistant_seen), Floating assistant panel, Auth: argon2 password hashing + JWT httpOnly cookie (+57 more)

### Community 2 - "Script smoke"
Cohesion: 0.06
Nodes (44): _block(), _blocks(), _cancel_active(), check_booking(), check_chat(), check_health(), check_me(), check_packages() (+36 more)

### Community 3 - "Đồ thị LangGraph"
Cohesion: 0.07
Nodes (25): build_graph(), agent(), output_guard(), prompt(), safety_check(), tools(), _customer_texts(), flag_of() (+17 more)

### Community 4 - "Form và bộ lọc giao diện"
Cohesion: 0.10
Nodes (38): Alerts, AlertsPanel(), STATUS_ITEMS, metadata, Page(), ConsultantView(), STATUS_ITEMS, Field() (+30 more)

### Community 5 - "Ghi chú dự án và Medi"
Cohesion: 0.05
Nodes (42): Medi: đặt khám nhanh 3 bước — Kế hoạch 7, AskMediBar, ChatMessage.source (chat | quick), check_quick_booking (bước smoke đặt khám nhanh), booking.check_slot và textnorm.vn_label (chuyển từ agent/tools.py), AgentState.emergency_cleared và khối quick_gate, Kịch bản eval 29–33 (khóa quick, no_age_question), HomeMedi (khung chat trong Shadow DOM) (+34 more)

### Community 6 - "Trang so sánh và cảnh báo"
Cohesion: 0.16
Nodes (33): metadata, Page(), BookView(), shortWhen(), metadata, Page(), CompareView(), metadata (+25 more)

### Community 7 - "API chat và nút agent"
Cohesion: 0.13
Nodes (24): finish_blocks(), AgentContext, Conversation, MessageOut, TurnOut, abandon_pending(), age_of(), agent_context() (+16 more)

### Community 8 - "Test đặt lịch"
Cohesion: 0.13
Nodes (22): book(), cancel(), checklist(), my_bookings(), Booking, BookingOut, ConsultantBookingOut, BookingError (+14 more)

### Community 9 - "Dịch vụ danh mục gói"
Cohesion: 0.09
Nodes (21): Hospital, Package, ChecklistItem, CompareRow, _active_packages(), CatalogError, compare_packages(), get_hospital() (+13 more)

### Community 10 - "Test tools agent"
Cohesion: 0.11
Nodes (24): Chunk, chunk_markdown(), search_prep_docs(), seed_prep_docs(), execute_tool_call(), PrepChunk, test_chunk_markdown_by_heading(), test_chunk_markdown_skips_empty_intro() (+16 more)

### Community 11 - "Eval hội thoại Gemini"
Cohesion: 0.05
Nodes (36): Kế hoạch 3: Giao diện đặt khám, AuthProvider / useAuth, Trang đặt lịch /book/[code], Trang danh mục (home, hospitals, packages, compare), CompareTable, Trang tư vấn viên /consultant, lib/api.ts (api(), ApiError), lib/format.ts (formatVnd, formatDateTimeVN, toggleCode...) (+28 more)

### Community 12 - "Cấu hình, LLM và eval"
Cohesion: 0.09
Nodes (15): run_migrations_offline(), run_migrations_online(), _url(), get_chat_model(), get_embeddings(), get_settings(), _check_pending_time(), main() (+7 more)

### Community 13 - "Thẻ khối trong chat"
Cohesion: 0.14
Nodes (27): BlockView(), Note(), QuickConfirmCard(), UrgentAlert(), BookingCard(), BookingSummary(), PrepChecklist(), SlotPicker() (+19 more)

### Community 14 - "Test đồ thị agent"
Cohesion: 0.15
Nodes (28): turn_input(), ai_tool(), FakeToolModel, run(), test_booking_interrupt_and_resume(), test_emergency_carries_to_next_turn(), test_emergency_from_tool_resets_clearance(), test_emergency_from_tool_skips_other_calls() (+20 more)

### Community 15 - "Tools tra cứu gói"
Cohesion: 0.12
Nodes (12): _brief(), check_symptoms(), compare_packages(), create_booking(), _error(), get_available_slots(), get_package_details(), get_prep_checklist() (+4 more)

### Community 16 - "Test output guard"
Cohesion: 0.12
Nodes (30): check(), find_amounts(), find_package_codes(), _seed_guard_args(), test_allowed_medical_wording(), test_code_check_needs_brackets_or_known_hospital(), test_compound_amounts(), test_find_amounts() (+22 more)

### Community 17 - "Lỗi lệnh nhanh và test"
Cohesion: 0.12
Nodes (14): Base, _pk(), ServiceItem, TimeSlot, today_vn(), main(), seed_slots(), main() (+6 more)

### Community 18 - "Khung chat nổi"
Cohesion: 0.12
Nodes (24): confirm(), metadata, Page(), BookingsView(), cancel(), resolve(), cancel(), MediIntro() (+16 more)

### Community 19 - "AssistantProvider"
Cohesion: 0.11
Nodes (30): Choice(), Group(), QuickStart(), AgeGroup, ChecklistItem, CompareData, ConsultantBooking, Gender (+22 more)

### Community 20 - "Giao diện mới và chuyển động"
Cohesion: 0.09
Nodes (25): Route group frontend/app/(app) với Tailwind + shadcn, Đồ thị graphify-out, chạy /graphify --update sau mỗi kế hoạch, Trang chủ dựng theo taste-skill, kit nguyên văn public/assets + home.css, Khung chat Medi trang chủ trong Shadow DOM (npm run medi-css), MediFlow-AI — ghi chú cho Claude, Bảng trạng thái kế hoạch 1-9, Production: Vercel → Render → Neon, scripts.smoke kiểm tra production --with-chat (+17 more)

### Community 21 - "AssistantProvider (2)"
Cohesion: 0.10
Nodes (26): Assistant, AssistantContext, AssistantProvider(), errorOf(), Stale, { apiMock, auth }, PENDING, Probe() (+18 more)

### Community 22 - "Fixture test backend"
Cohesion: 0.12
Nodes (20): hash_password(), catalog(), check_test_url(), client(), _client_for(), consultant_client(), ctx(), customer() (+12 more)

### Community 23 - "API đăng nhập và khách"
Cohesion: 0.12
Nodes (9): ensure_guest(), parse_guest(), read_guest(), sign_guest(), _signature(), test_unknown_conversation_404(), test_cannot_reuse_signature_for_other_id(), test_rejects_bad_cookie() (+1 more)

### Community 24 - "Output guard"
Cohesion: 0.12
Nodes (16): _after_last_connector(), _amount_patterns(), _contains(), _decimal(), _forbidden_sentences(), _grammar(), alt(), form() (+8 more)

### Community 25 - "Cờ đỏ và mức nặng"
Cohesion: 0.13
Nodes (24): detect(), evaluate_codes(), Hit, red_flags.yaml (luật cờ đỏ), test_redact_never_hides_red_flags(), _strip_marks(), test_bad_yaml_is_rejected(), test_corpus_detected() (+16 more)

### Community 26 - "Test MediIntro và SlotPicker"
Cohesion: 0.10
Nodes (19): HERO_ASK_ID, a, auth, flush(), renderWithMockedAssistant(), submit(), type(), heroAskForm() (+11 more)

### Community 27 - "Lệnh đặt khám nhanh"
Cohesion: 0.20
Nodes (16): QuickPickSlot, QuickSearch, QuickSlots, checkpoint_messages(), _criteria(), describe(), QuickStep, _refused() (+8 more)

### Community 28 - "Spike Gemini"
Cohesion: 0.09
Nodes (9): Settings, get_db(), get_available_slots(), Intake, main(), search_packages(), test_rejected_secret_is_not_printed_in_error(), test_rejects_placeholder_or_short_secrets() (+1 more)

### Community 29 - "Ngữ pháp phủ định"
Cohesion: 0.12
Nodes (17): _not_vietnamese(), _clause_before(), Grammar, _grammar(), single_words(), _list_goes_on(), _load(), _negated() (+9 more)

### Community 30 - "API chat và nút agent (2)"
Cohesion: 0.18
Nodes (9): confirm(), create(), get(), _guest(), quick(), _raise(), send(), ChatError (+1 more)

### Community 31 - "Vòng đời checkpoint"
Cohesion: 0.11
Nodes (11): get_checkpointer(), make_checkpointer(), psycopg_url(), _Pool, _Saver, test_app_shutdown_closes_checkpointer(), test_checkpointer_survives_connections_closed_by_server(), test_close_checkpointer_closes_pool_when_created() (+3 more)

### Community 32 - "Khởi tạo app FastAPI"
Cohesion: 0.13
Nodes (9): hospital_detail(), list_hospitals(), compare_packages(), package_detail(), search_packages(), HospitalDetailOut, HospitalOut, PackageDetailOut (+1 more)

### Community 33 - "Schema API"
Cohesion: 0.13
Nodes (12): me(), BookingIn, CompareOut, ConfirmIn, ItemOut, LoginIn, MessageIn, PageContext (+4 more)

### Community 34 - "Che PII"
Cohesion: 0.14
Nodes (11): _flags(), _name_end(), redact(), _redact_names(), has_vi_marks(), test_decomposed_accents_are_redacted(), test_keeps_non_pii(), test_long_text_is_fast() (+3 more)

### Community 35 - "Form và bộ lọc giao diện (2)"
Cohesion: 0.15
Nodes (14): metadata, Page(), LoginView(), metadata, Page(), RegisterView(), useFinishAuth(), AuthShell() (+6 more)

### Community 36 - "Seed người dùng và test auth"
Cohesion: 0.13
Nodes (11): login(), logout(), register(), clear_auth_cookie(), create_access_token(), current_user(), optional_user(), require_role() (+3 more)

### Community 37 - "Header, nút và Sheet"
Cohesion: 0.16
Nodes (15): AppLayout(), viewport, BrandLink(), BrandMark(), ActiveNavLinks(), initial(), NavItem, NavLinks() (+7 more)

### Community 38 - "Luật cờ đỏ YAML"
Cohesion: 0.09
Nodes (22): accented_negations, exact, except, phrases, exact, except, not_after, phrases (+14 more)

### Community 39 - "Khung chat nổi (2)"
Cohesion: 0.21
Nodes (16): AskMediBar(), useAssistant(), AssistantWidget(), ChatPanel(), TitleLike, BookingConfirm(), InlineLogin(), useMediaQuery() (+8 more)

### Community 40 - "API tư vấn viên"
Cohesion: 0.18
Nodes (11): raise_http(), alerts(), all_bookings(), cancel(), conversation(), resolve_alert(), Alert, AlertOut (+3 more)

### Community 41 - "Lỗi lệnh nhanh và test (2)"
Cohesion: 0.15
Nodes (13): Pacer, RawReplies, booking_call(), run(), test_amount_checks(), test_data_line_in_answer_is_a_problem(), test_mentions_any_on_final_answer(), test_no_age_question() (+5 more)

### Community 42 - "Cấu hình shadcn"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 43 - "Phụ thuộc dev frontend"
Cohesion: 0.13
Nodes (21): devDependencies, jsdom@^26.1.0, tailwindcss@4.3.3, @tailwindcss/cli@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.5, @types/react@^19, @types/react-dom@^19 (+13 more)

### Community 44 - "Test AssistantWidget"
Cohesion: 0.14
Nodes (15): { apiMock, auth }, barInput(), button(), flush(), introDelayWith(), mount(), openChat(), PENDING (+7 more)

### Community 45 - "Migration Alembic"
Cohesion: 0.14
Nodes (7): upgrade(), upgrade(), downgrade(), upgrade(), test_agent_tables_and_vector_extension(), test_conversation_needs_an_owner(), test_migration_creates_business_tables()

### Community 46 - "Test đặt lịch (2)"
Cohesion: 0.15
Nodes (15): book(), first_slot(), test_book_and_price_snapshot(), test_booking_rejections(), test_cancel_rules(), test_cannot_cancel_past_booking(), test_checklist(), test_consultant_filter_by_date_and_status() (+7 more)

### Community 47 - "Test AskMediBar"
Cohesion: 0.15
Nodes (12): a, flush(), media, renderBar(), setValue(), submit(), type(), ASK_HINT_MS (+4 more)

### Community 48 - "Cấu hình TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 49 - "Dịch vụ danh mục gói (2)"
Cohesion: 0.18
Nodes (11): slug_vi(), _load(), seed_catalog(), seed_rag(), _upsert(), test_seed_catalog_is_idempotent(), test_seed_hospitals_marked_simulated(), test_seed_rag_skipped_without_key() (+3 more)

### Community 50 - "Test prompt"
Cohesion: 0.21
Nodes (16): prompt(), test_always_answers_in_vietnamese(), test_corrects_wrong_price_from_customer(), test_medi_persona_requirements(), test_next_step_hint_only_after_tool_result(), test_no_red_flag_note_without_flag(), test_page_context(), test_page_context_looks_up_only_when_asked() (+8 more)

### Community 51 - "Câu mẫu cờ đỏ"
Cohesion: 0.12
Nodes (16): co_giat, dau_bung_du_doi, dau_keo_dai, dau_nguc, dot_quy, ho_keo_dai, kho_tho, khoi_u (+8 more)

### Community 52 - "Docker Compose Postgres"
Cohesion: 0.12
Nodes (16): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+8 more)

### Community 53 - "Test MediIntro và SlotPicker (3)"
Cohesion: 0.19
Nodes (12): MediAvatar(), click(), flush(), press(), render(), MessageList(), WelcomeMessage(), ChatMessage (+4 more)

### Community 54 - "Định dạng và so sánh gói"
Cohesion: 0.18
Nodes (11): CompareTable(), onlyDifferent(), CATEGORY_ICON, CategoryIcon(), TAG_ICON, byCategory(), CATEGORY_LABEL, CITY_OPTIONS (+3 more)

### Community 55 - "Khởi tạo app FastAPI (2)"
Cohesion: 0.14
Nodes (5): close_checkpointer(), health(), lifespan(), _message(), validation_error()

### Community 56 - "Seed người dùng và test auth (2)"
Cohesion: 0.20
Nodes (6): verify_password(), User, seed_users(), test_register_sets_httponly_cookie_and_customer_role(), test_seed_users_creates_consultant(), test_seed_users_never_promotes_existing_customer()

### Community 57 - "Tài liệu chuẩn bị (RAG)"
Cohesion: 0.13
Nodes (15): Chuẩn bị cho ngày khám, Đến sớm 15 phút, nghỉ ngơi, tránh rượu bia hôm trước, Giấy tờ cần mang (CCCD, thẻ BHYT, kết quả cũ, danh sách thuốc), Nhịn ăn và lấy máu xét nghiệm, Khi nhịn ăn: được uống nước lọc, không cà phê/trà/sữa/rượu bia, Nhịn ăn 8-10 tiếng cho xét nghiệm đường huyết và mỡ máu, Đang dùng thuốc: hỏi bác sĩ điều trị, không tự ngừng, Chuẩn bị siêu âm (+7 more)

### Community 58 - "Trang chủ"
Cohesion: 0.20
Nodes (12): Arrow(), Check(), css(), Home(), HOSPITALS, KIT, metadata, PRICES (+4 more)

### Community 59 - "Phụ thuộc frontend"
Cohesion: 0.13
Nodes (15): dependencies, @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.5.2, date-fns@^4.4.0, lucide-react@^1.77.0, next@16.4.6, react@19.3.0 (+7 more)

### Community 60 - "Header, nút và Sheet (2)"
Cohesion: 0.35
Nodes (8): CompareBar(), PackageCard(), PackageIcon(), Button(), buttonVariants, Calendar(), CalendarDayButton(), cn

### Community 61 - "Lỗi lệnh nhanh và test (3)"
Cohesion: 0.17
Nodes (4): test_consultant_date_filter_at_0630_vn(), test_date_from_window_end_is_vn_local(), test_far_dates_rejected(), test_non_duplicate_integrity_error_not_masked()

### Community 62 - "Danh sách tin nhắn"
Cohesion: 0.21
Nodes (9): button(), click(), flush(), PKG, queryButton(), render(), SEARCH, slots (+1 more)

### Community 63 - "Giới hạn đăng nhập sai"
Cohesion: 0.31
Nodes (3): LoginLimiter, test_limiter_blocks_after_max_failures_then_expires(), test_limiter_reset_clears_failures()

### Community 64 - "Trang đăng nhập và hủy lịch"
Cohesion: 0.29
Nodes (8): beVietnam, inter, metadata, RootLayout(), Auth, AuthContext, AuthProvider(), fetchMe()

### Community 65 - "QuickProgress"
Cohesion: 0.29
Nodes (8): QuickProgress(), button(), click(), flush(), queryButton(), render(), USER, QUICK_STEPS

### Community 67 - "Script frontend"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, medi-css, prebuild, predev, start (+1 more)

### Community 70 - "Khởi tạo app FastAPI (3)"
Cohesion: 0.33
Nodes (3): package_slots(), SlotOut, within_a_year()

### Community 71 - "ESLint"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.6, eslint, eslint-config-next

### Community 72 - "Icon file"
Cohesion: 0.40
Nodes (6): Default create-next-app starter assets, File icon (document page outline, grey), Globe icon (circle with meridians), Next.js wordmark logo (black), Vercel triangle logo (white), Browser window icon (grey)

### Community 73 - "Kế hoạch 2: lõi an toàn"
Cohesion: 0.50
Nodes (3): Kế hoạch 1: Khởi tạo dự án + nền backend, Monorepo backend FastAPI + frontend Next.js, Kế hoạch 2: Lõi an toàn

### Community 75 - "Chuẩn bị khám phụ khoa"
Cohesion: 0.67
Nodes (3): Chuẩn bị khám phụ khoa, 48 giờ trước khám: không quan hệ, thụt rửa, đặt thuốc âm đạo, Tránh kỳ kinh, khám sau sạch kinh 3-5 ngày

## Knowledge Gaps
- **62 isolated node(s):** `mediflow-backend`, `Đề VMEC-15, chỉ làm phần Cơ bản`, `Route group frontend/app/(app) với Tailwind + shadcn`, `scripts.smoke kiểm tra production --with-chat`, `Tính năng (đặt khám không cần trợ lý, hai vai trò, trợ lý Medi, an toàn)` (+57 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 616 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `get_settings()` connect `Cấu hình, LLM và eval` to `Khởi tạo app FastAPI`, `Schema API`, `Test API chat`, `Seed người dùng và test auth`, `API chat và nút agent`, `Lỗi lệnh nhanh và test`, `Dịch vụ danh mục gói (2)`, `Fixture test backend`, `API đăng nhập và khách`, `Spike Gemini`, `Vòng đời checkpoint`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Are the 28 inferred relationships involving `Booking` (e.g. with `checklist()` and `BookingOut`) actually correct?**
  _`Booking` has 28 INFERRED edges - model-reasoned connections that need verification._
- **What connects `mediflow-backend`, `Đề VMEC-15, chỉ làm phần Cơ bản`, `Route group frontend/app/(app) với Tailwind + shadcn` to the rest of the system?**
  _62 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Test API chat` be split into smaller, more focused modules?**
  _Cohesion score 0.06227645697454239 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Trang so sánh và cảnh báo` to `Form và bộ lọc giao diện`, `Thẻ khối trong chat`, `Khung chat nổi`, `AssistantProvider`, `AssistantProvider (2)`, `Test MediIntro và SlotPicker`, `Form và bộ lọc giao diện (2)`, `Header, nút và Sheet`, `Khung chat nổi (2)`, `Phụ thuộc dev frontend`, `Test AssistantWidget`, `Test AskMediBar`, `Test MediIntro và SlotPicker (3)`, `Trang chủ`, `Phụ thuộc frontend`, `Header, nút và Sheet (2)`, `Danh sách tin nhắn`, `Trang đăng nhập và hủy lịch`, `QuickProgress`, `Component bảng`, `Component thẻ`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `Kiến trúc tổng thể` be split into smaller, more focused modules?**
  _Cohesion score 0.05289193302891933 - nodes in this community are weakly interconnected._
- **Why does `redact()` connect `Che PII` to `Đồ thị LangGraph`, `API chat và nút agent`, `Eval hội thoại Gemini`, `Cấu hình, LLM và eval`, `Test output guard`, `Cờ đỏ và mức nặng`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._