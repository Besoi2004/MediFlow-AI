# Graph Report - MediFlow-AI  (2026-12-12)

## Corpus Check
- 215 files · ~127,693 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 20 file(s) not represented in the graph (top: (none) 12, .example 2, .css 2)

## Summary
- 1981 nodes · 5654 edges · 79 communities (66 shown, 13 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 332 edges (avg confidence: 0.91)
- Token cost: 165,851 input · 0 output

## Community Hubs (Navigation)
- Lỗi lệnh nhanh và test
- Kiến trúc tổng thể
- AssistantProvider
- Trang so sánh và cảnh báo
- Script smoke
- Test API chat
- Form và bộ lọc giao diện
- Ghi chú dự án và Medi
- Dịch vụ danh mục gói
- Tools tra cứu gói
- Header, nút và Sheet
- Khung chat nổi
- API chat và nút agent
- Thẻ khối trong chat
- Test tools agent
- Test đặt lịch
- Eval hội thoại Gemini
- API tư vấn viên
- Cấu hình, LLM và eval
- Test đồ thị agent
- Test output guard
- Đồ thị LangGraph
- Output guard
- Seed người dùng và test auth
- API chat và nút agent (2)
- Lệnh đặt khám nhanh
- Schema API
- API đăng nhập và khách
- Khởi tạo app FastAPI
- Vòng đời checkpoint
- Cờ đỏ và mức nặng
- Fixture test backend
- Che PII
- Luật cờ đỏ YAML
- Ngữ pháp phủ định
- Cấu hình shadcn
- Phụ thuộc dev frontend
- Trang đăng nhập và hủy lịch
- Migration Alembic
- Test AssistantWidget
- Test MediIntro và SlotPicker
- Cấu hình TypeScript
- Đồ thị LangGraph (2)
- Test prompt
- Pacer eval và giờ xác nhận
- Câu mẫu cờ đỏ
- Docker Compose Postgres
- Test cấu hình backend
- Tài liệu chuẩn bị (RAG)
- Trang chủ
- Định dạng và so sánh gói
- Phụ thuộc frontend
- Spike Gemini
- Đồ thị LangGraph (3)
- Test AskMediBar
- Test MediIntro và SlotPicker (2)
- Giới hạn đăng nhập sai
- Danh sách tin nhắn
- Test MediIntro và SlotPicker (3)
- API đăng nhập và khách (2)
- Script frontend
- Script medi-css
- QuickProgress
- ESLint
- Icon file
- Kế hoạch 2: lõi an toàn
- API chat và nút agent (3)
- Chuẩn bị khám phụ khoa
- Trang đăng nhập và hủy lịch (2)
- Giao diện mới và chuyển động
- Kế hoạch 1 và 3
- Giao diện mới và chuyển động (2)
- Phụ thuộc frontend (2)
- Dự án backend

## God Nodes (most connected - your core abstractions)
1. `tomorrow_at()` - 56 edges
2. `react` - 53 edges
3. `new_conv()` - 49 edges
4. `Booking` - 46 edges
5. `today_vn()` - 45 edges
6. `PageSkeleton()` - 45 edges
7. `get_settings()` - 43 edges
8. `Button()` - 43 edges
9. `User` - 41 edges
10. `next` - 39 edges

## Surprising Connections (you probably didn't know these)
- `list_available_slots()` --references--> `VN_TZ`  [EXTRACTED]
  backend/app/services/booking.py → docs/superpowers/plans/2026-11-21-plan-1-khoi-tao-va-backend.md
- `Query: how create_booking connects Package, TimeSlot and Booking` --references--> `book()`  [EXTRACTED]
  graphify-out/memory/query_20261121_135555_6d5ba0b5_how_does_create_booking_connect_package__timeslot.md → backend/app/api/bookings.py
- `Package as the single shared ORM record for price, eligibility, tags and items` --rationale_for--> `Package`  [EXTRACTED]
  graphify-out/memory/query_20261121_134958_edf6de8f_why_does_package_connect_the_catalog_models_commun.md → backend/app/models.py
- `Query: how create_booking connects Package, TimeSlot and Booking` --references--> `Package`  [EXTRACTED]
  graphify-out/memory/query_20261121_135555_6d5ba0b5_how_does_create_booking_connect_package__timeslot.md → backend/app/models.py
- `Query: how create_booking connects Package, TimeSlot and Booking` --references--> `Booking`  [EXTRACTED]
  graphify-out/memory/query_20261121_135555_6d5ba0b5_how_does_create_booking_connect_package__timeslot.md → backend/app/models.py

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
- **Luồng xử lý lỗi giao diện (api, 422, safeNext, ErrorState)** — docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_lib_api, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_vi_422_handler, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_lib_nav, docs_superpowers_plans_2026_11_21_plan_3_giao_dien_dat_kham_pagestate [INFERRED 0.85]

## Communities (79 total, 13 thin omitted)

### Community 0 - "Lỗi lệnh nhanh và test"
Cohesion: 0.05
Nodes (51): QuickError, today_vn(), VN_TZ, _check_pending_time(), seed_slots(), main(), topup(), tomorrow_at() (+43 more)

### Community 1 - "Kiến trúc tổng thể"
Cohesion: 0.05
Nodes (65): LangGraph agent graph, agent node (LLM + tools), Agent state (messages, user_context, page_context, red_flag, turn_blocks), alerts table, Overall architecture (Next.js → FastAPI → Postgres/pgvector), Assistant auto-open on first visit (assistant_seen), Floating assistant panel, Auth: argon2 password hashing + JWT httpOnly cookie (+57 more)

### Community 2 - "AssistantProvider"
Cohesion: 0.06
Nodes (59): Assistant, AssistantContext, AssistantProvider(), errorOf(), Stale, { apiMock, auth }, PENDING, Probe() (+51 more)

### Community 3 - "Trang so sánh và cảnh báo"
Cohesion: 0.12
Nodes (43): metadata, Page(), BookView(), shortWhen(), metadata, Page(), BookingsView(), metadata (+35 more)

### Community 4 - "Script smoke"
Cohesion: 0.06
Nodes (44): _block(), _blocks(), _cancel_active(), check_booking(), check_chat(), check_health(), check_me(), check_packages() (+36 more)

### Community 5 - "Test API chat"
Cohesion: 0.09
Nodes (56): ChatMessage, _booking_call(), _BrokenAgent, limit(), new_conv(), say(), test_abandoned_booking_note_only_on_booking_call(), test_alert_saved_when_llm_fails() (+48 more)

### Community 6 - "Form và bộ lọc giao diện"
Cohesion: 0.10
Nodes (41): Alerts, AlertsPanel(), STATUS_ITEMS, ConsultantView(), STATUS_ITEMS, LoginView(), metadata, Page() (+33 more)

### Community 7 - "Ghi chú dự án và Medi"
Cohesion: 0.05
Nodes (46): MediFlow-AI — ghi chú cho Claude, Bảng kế hoạch 1–8 và trạng thái, Cấu trúc frontend: route group (app) và trang chủ taste-skill, Đồ thị tri thức graphify-out, Medi: đặt khám nhanh 3 bước — Kế hoạch 7, AskMediBar, ChatMessage.source (chat | quick), check_quick_booking (bước smoke đặt khám nhanh) (+38 more)

### Community 8 - "Dịch vụ danh mục gói"
Cohesion: 0.07
Nodes (26): Base, Hospital, _pk(), ServiceItem, CompareOut, CompareRow, CatalogError, compare_packages() (+18 more)

### Community 9 - "Tools tra cứu gói"
Cohesion: 0.09
Nodes (20): _brief(), check_symptoms(), compare_packages(), _error(), get_available_slots(), get_package_details(), get_prep_checklist(), _json() (+12 more)

### Community 10 - "Header, nút và Sheet"
Cohesion: 0.10
Nodes (29): AppLayout(), viewport, POINTS, BrandLink(), BrandMark(), CompareBar(), HospitalCard(), PackageCard() (+21 more)

### Community 11 - "Khung chat nổi"
Cohesion: 0.12
Nodes (30): AskMediBar(), useAssistant(), AssistantWidget(), ChatPanel(), TitleLike, BookingConfirm(), MediAvatar(), MediIntro() (+22 more)

### Community 12 - "API chat và nút agent"
Cohesion: 0.15
Nodes (25): Conversation, MessageOut, TurnOut, abandon_pending(), age_of(), agent_context(), _alerts_this_turn(), _cfg() (+17 more)

### Community 13 - "Thẻ khối trong chat"
Cohesion: 0.14
Nodes (31): BlockView(), Note(), MessageList(), QuickConfirmCard(), UrgentAlert(), BookingCard(), BookingSummary(), PrepChecklist() (+23 more)

### Community 14 - "Test tools agent"
Cohesion: 0.11
Nodes (24): Chunk, chunk_markdown(), search_prep_docs(), seed_prep_docs(), execute_tool_call(), PrepChunk, test_chunk_markdown_by_heading(), test_chunk_markdown_skips_empty_intro() (+16 more)

### Community 15 - "Test đặt lịch"
Cohesion: 0.11
Nodes (26): TimeSlot, check_slot(), create_booking(), list_available_slots(), list_bookings(), _local_day_start(), _lock(), _now() (+18 more)

### Community 16 - "Eval hội thoại Gemini"
Cohesion: 0.05
Nodes (36): Kế hoạch 3: Giao diện đặt khám, AuthProvider / useAuth, Trang đặt lịch /book/[code], Trang danh mục (home, hospitals, packages, compare), CompareTable, Trang tư vấn viên /consultant, lib/api.ts (api(), ApiError), lib/format.ts (formatVnd, formatDateTimeVN, toggleCode...) (+28 more)

### Community 17 - "API tư vấn viên"
Cohesion: 0.12
Nodes (17): create_booking(), book(), cancel(), checklist(), my_bookings(), raise_http(), alerts(), all_bookings() (+9 more)

### Community 18 - "Cấu hình, LLM và eval"
Cohesion: 0.09
Nodes (15): run_migrations_offline(), run_migrations_online(), _url(), get_chat_model(), get_settings(), seed_rag(), fresh_model_cache(), test_chat_model_has_timeout_and_few_retries() (+7 more)

### Community 19 - "Test đồ thị agent"
Cohesion: 0.15
Nodes (28): turn_input(), ai_tool(), FakeToolModel, run(), test_booking_interrupt_and_resume(), test_emergency_carries_to_next_turn(), test_emergency_from_tool_resets_clearance(), test_emergency_from_tool_skips_other_calls() (+20 more)

### Community 20 - "Test output guard"
Cohesion: 0.12
Nodes (31): check(), find_amounts(), find_package_codes(), _seed_guard_args(), test_allowed_medical_wording(), test_code_check_needs_brackets_or_known_hospital(), test_compound_amounts(), test_find_amounts() (+23 more)

### Community 21 - "Đồ thị LangGraph"
Cohesion: 0.10
Nodes (18): output_guard(), safety_check(), tools(), _customer_texts(), finish_blocks(), flag_of(), guard_kwargs(), _ordered_calls() (+10 more)

### Community 22 - "Output guard"
Cohesion: 0.10
Nodes (19): _after_last_connector(), _amount_patterns(), _contains(), _decimal(), _forbidden_sentences(), _grammar(), alt(), form() (+11 more)

### Community 23 - "Seed người dùng và test auth"
Cohesion: 0.10
Nodes (12): current_user(), hash_password(), optional_user(), require_role(), verify_password(), User, main(), seed_users() (+4 more)

### Community 24 - "API chat và nút agent (2)"
Cohesion: 0.14
Nodes (13): me(), confirm(), create(), get(), _guest(), quick(), _raise(), send() (+5 more)

### Community 25 - "Lệnh đặt khám nhanh"
Cohesion: 0.18
Nodes (18): QuickBook, QuickPickSlot, QuickSearch, QuickSlots, BookingError, checkpoint_messages(), _criteria(), describe() (+10 more)

### Community 26 - "Schema API"
Cohesion: 0.11
Nodes (13): hospital_detail(), list_hospitals(), BookingIn, ConfirmIn, HospitalDetailOut, HospitalOut, ItemOut, LoginIn (+5 more)

### Community 27 - "API đăng nhập và khách"
Cohesion: 0.12
Nodes (9): ensure_guest(), parse_guest(), read_guest(), sign_guest(), _signature(), test_unknown_conversation_404(), test_cannot_reuse_signature_for_other_id(), test_rejects_bad_cookie() (+1 more)

### Community 28 - "Khởi tạo app FastAPI"
Cohesion: 0.08
Nodes (8): compare_packages(), package_slots(), search_packages(), health(), _message(), validation_error(), SlotOut, within_a_year()

### Community 29 - "Vòng đời checkpoint"
Cohesion: 0.11
Nodes (13): close_checkpointer(), get_checkpointer(), make_checkpointer(), psycopg_url(), lifespan(), _Pool, _Saver, test_app_shutdown_closes_checkpointer() (+5 more)

### Community 30 - "Cờ đỏ và mức nặng"
Cohesion: 0.14
Nodes (22): detect(), evaluate_codes(), Hit, red_flags.yaml (luật cờ đỏ), _strip_marks(), test_bad_yaml_is_rejected(), test_corpus_detected(), test_corpus_no_false_alarm() (+14 more)

### Community 31 - "Fixture test backend"
Cohesion: 0.15
Nodes (16): catalog(), client(), _client_for(), consultant_client(), ctx(), customer(), customer_client(), db() (+8 more)

### Community 32 - "Che PII"
Cohesion: 0.14
Nodes (11): _flags(), _name_end(), redact(), _redact_names(), has_vi_marks(), test_decomposed_accents_are_redacted(), test_keeps_non_pii(), test_long_text_is_fast() (+3 more)

### Community 33 - "Luật cờ đỏ YAML"
Cohesion: 0.09
Nodes (22): accented_negations, exact, except, phrases, exact, except, not_after, phrases (+14 more)

### Community 34 - "Ngữ pháp phủ định"
Cohesion: 0.15
Nodes (14): _clause_before(), Grammar, _grammar(), single_words(), _list_goes_on(), _load(), _negated(), Pattern (+6 more)

### Community 35 - "Cấu hình shadcn"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 36 - "Phụ thuộc dev frontend"
Cohesion: 0.13
Nodes (21): devDependencies, jsdom@^26.1.0, tailwindcss@4.3.3, @tailwindcss/cli@4.3.3, @tailwindcss/turbopack@4.3.3, @types/node@^22.20.5, @types/react@^19, @types/react-dom@^19 (+13 more)

### Community 37 - "Trang đăng nhập và hủy lịch"
Cohesion: 0.14
Nodes (18): confirm(), cancel(), resolve(), cancel(), beVietnam, inter, metadata, RootLayout() (+10 more)

### Community 38 - "Migration Alembic"
Cohesion: 0.14
Nodes (7): upgrade(), upgrade(), downgrade(), upgrade(), test_agent_tables_and_vector_extension(), test_conversation_needs_an_owner(), test_migration_creates_business_tables()

### Community 39 - "Test AssistantWidget"
Cohesion: 0.15
Nodes (14): { apiMock, auth }, barInput(), button(), flush(), introDelayWith(), mount(), openChat(), PENDING (+6 more)

### Community 40 - "Test MediIntro và SlotPicker"
Cohesion: 0.14
Nodes (11): HERO_ASK_ID, heroAskForm(), heroAskInput(), HomeMedi(), cssLink(), FakeIO, host(), observed (+3 more)

### Community 41 - "Cấu hình TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 42 - "Đồ thị LangGraph (2)"
Cohesion: 0.14
Nodes (5): _page(), _profile(), system_prompt(), AgentContext, AgentState

### Community 43 - "Test prompt"
Cohesion: 0.21
Nodes (16): prompt(), test_always_answers_in_vietnamese(), test_corrects_wrong_price_from_customer(), test_medi_persona_requirements(), test_next_step_hint_only_after_tool_result(), test_no_red_flag_note_without_flag(), test_page_context(), test_page_context_looks_up_only_when_asked() (+8 more)

### Community 44 - "Pacer eval và giờ xác nhận"
Cohesion: 0.14
Nodes (4): get_embeddings(), main(), Pacer, RawReplies

### Community 45 - "Câu mẫu cờ đỏ"
Cohesion: 0.12
Nodes (16): co_giat, dau_bung_du_doi, dau_keo_dai, dau_nguc, dot_quy, ho_keo_dai, kho_tho, khoi_u (+8 more)

### Community 46 - "Docker Compose Postgres"
Cohesion: 0.12
Nodes (16): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+8 more)

### Community 47 - "Test cấu hình backend"
Cohesion: 0.18
Nodes (7): Settings, get_db(), check_test_url(), _test_url(), test_refuses_test_db_equal_to_dev_db(), test_rejected_secret_is_not_printed_in_error(), test_rejects_placeholder_or_short_secrets()

### Community 48 - "Tài liệu chuẩn bị (RAG)"
Cohesion: 0.13
Nodes (15): Chuẩn bị cho ngày khám, Đến sớm 15 phút, nghỉ ngơi, tránh rượu bia hôm trước, Giấy tờ cần mang (CCCD, thẻ BHYT, kết quả cũ, danh sách thuốc), Nhịn ăn và lấy máu xét nghiệm, Khi nhịn ăn: được uống nước lọc, không cà phê/trà/sữa/rượu bia, Nhịn ăn 8-10 tiếng cho xét nghiệm đường huyết và mỡ máu, Đang dùng thuốc: hỏi bác sĩ điều trị, không tự ngừng, Chuẩn bị siêu âm (+7 more)

### Community 49 - "Trang chủ"
Cohesion: 0.20
Nodes (12): Arrow(), Check(), css(), Home(), HOSPITALS, KIT, metadata, PRICES (+4 more)

### Community 50 - "Định dạng và so sánh gói"
Cohesion: 0.18
Nodes (12): CompareTable(), CATEGORY_ICON, CategoryIcon(), TAG_ICON, CompareData, byCategory(), CATEGORY_LABEL, CITY_OPTIONS (+4 more)

### Community 51 - "Phụ thuộc frontend"
Cohesion: 0.13
Nodes (15): dependencies, @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.5.2, date-fns@^4.4.0, lucide-react@^1.77.0, next@16.4.6, react@19.3.0 (+7 more)

### Community 52 - "Spike Gemini"
Cohesion: 0.18
Nodes (5): get_available_slots(), Intake, main(), search_packages(), Spike thử Gemini (tool call tiếng Việt, JSON, embedding)

### Community 53 - "Đồ thị LangGraph (3)"
Cohesion: 0.19
Nodes (6): build_graph(), agent(), prompt(), get_agent(), agent_with(), _make()

### Community 54 - "Test AskMediBar"
Cohesion: 0.21
Nodes (7): a, flush(), media, renderBar(), setValue(), submit(), type()

### Community 55 - "Test MediIntro và SlotPicker (2)"
Cohesion: 0.21
Nodes (9): slots, a, auth, flush(), renderWithMockedAssistant(), submit(), type(), react-dom@19.3.0 (+1 more)

### Community 56 - "Giới hạn đăng nhập sai"
Cohesion: 0.31
Nodes (3): LoginLimiter, test_limiter_blocks_after_max_failures_then_expires(), test_limiter_reset_clears_failures()

### Community 57 - "Danh sách tin nhắn"
Cohesion: 0.24
Nodes (8): button(), click(), flush(), PKG, queryButton(), render(), SEARCH, slots

### Community 58 - "Test MediIntro và SlotPicker (3)"
Cohesion: 0.24
Nodes (5): click(), flush(), press(), render(), vitest

### Community 59 - "API đăng nhập và khách (2)"
Cohesion: 0.29
Nodes (6): login(), logout(), register(), clear_auth_cookie(), create_access_token(), set_auth_cookie()

### Community 61 - "Script frontend"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, medi-css, prebuild, predev, start (+1 more)

### Community 64 - "QuickProgress"
Cohesion: 0.43
Nodes (6): button(), click(), flush(), queryButton(), render(), USER

### Community 65 - "ESLint"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.6, eslint, eslint-config-next

### Community 66 - "Icon file"
Cohesion: 0.40
Nodes (6): Default create-next-app starter assets, File icon (document page outline, grey), Globe icon (circle with meridians), Next.js wordmark logo (black), Vercel triangle logo (white), Browser window icon (grey)

### Community 67 - "Kế hoạch 2: lõi an toàn"
Cohesion: 0.50
Nodes (3): Kế hoạch 1: Khởi tạo dự án + nền backend, Monorepo backend FastAPI + frontend Next.js, Kế hoạch 2: Lõi an toàn

### Community 69 - "Chuẩn bị khám phụ khoa"
Cohesion: 0.67
Nodes (3): Chuẩn bị khám phụ khoa, 48 giờ trước khám: không quan hệ, thụt rửa, đặt thuốc âm đạo, Tránh kỳ kinh, khám sau sạch kinh 3-5 ngày

## Knowledge Gaps
- **59 isolated node(s):** `mediflow-backend`, `Đồ thị tri thức graphify-out`, `Tính năng (đặt khám không cần trợ lý, hai vai trò, trợ lý Medi, an toàn)`, `Giới hạn gói miễn phí (Render Free, Neon Free, Vercel Hobby)`, `Chạy trên máy khác` (+54 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 611 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **13 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Trang so sánh và cảnh báo` to `QuickProgress`, `AssistantProvider`, `Phụ thuộc dev frontend`, `Trang đăng nhập và hủy lịch`, `Form và bộ lọc giao diện`, `Test AssistantWidget`, `Test MediIntro và SlotPicker`, `Header, nút và Sheet`, `Khung chat nổi`, `Thẻ khối trong chat`, `Trang chủ`, `Phụ thuộc frontend`, `Test AskMediBar`, `Test MediIntro và SlotPicker (2)`, `Danh sách tin nhắn`, `Test MediIntro và SlotPicker (3)`, `Component bảng`, `Component thẻ`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Are the 28 inferred relationships involving `Booking` (e.g. with `checklist()` and `BookingOut`) actually correct?**
  _`Booking` has 28 INFERRED edges - model-reasoned connections that need verification._
- **What connects `mediflow-backend`, `Đồ thị tri thức graphify-out`, `Tính năng (đặt khám không cần trợ lý, hai vai trò, trợ lý Medi, an toàn)` to the rest of the system?**
  _59 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Lỗi lệnh nhanh và test` be split into smaller, more focused modules?**
  _Cohesion score 0.052614052614052616 - nodes in this community are weakly interconnected._
- **Why does `get_settings()` connect `Cấu hình, LLM và eval` to `Test API chat`, `API đăng nhập và khách`, `Dịch vụ danh mục gói`, `Pacer eval và giờ xác nhận`, `API chat và nút agent`, `Test cấu hình backend`, `API tư vấn viên`, `Spike Gemini`, `Seed người dùng và test auth`, `Schema API`, `API đăng nhập và khách (2)`, `Vòng đời checkpoint`, `Fixture test backend`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `Kiến trúc tổng thể` be split into smaller, more focused modules?**
  _Cohesion score 0.05289193302891933 - nodes in this community are weakly interconnected._
- **Should `AssistantProvider` be split into smaller, more focused modules?**
  _Cohesion score 0.05712050078247261 - nodes in this community are weakly interconnected._