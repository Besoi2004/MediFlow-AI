# Graph Report - MediFlow-AI  (2026-12-07)

## Corpus Check
- 48 files · ~97,164 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1814 nodes · 4678 edges · 92 communities (80 shown, 12 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 252 edges (avg confidence: 0.9)
- Token cost: 22,000 input · 16,000 output

## Community Hubs (Navigation)
- Đặt và hủy lịch hẹn
- Bộ dò cờ đỏ và che PII
- Fixture test và eval
- Script smoke và kế hoạch 5, 6
- Output guard và test
- Trang app và trạng thái tải
- Test API chat
- Service chat: gửi tin, xác nhận
- Kế hoạch 1 và 3
- Header, nút và Sheet
- Định dạng và so sánh gói
- Tools tra cứu gói
- Cấu hình, LLM và eval
- Mô hình DB và seed
- API client và thẻ lịch hẹn
- Trang tư vấn viên và lịch hẹn
- Schema hội thoại và API chat
- Danh mục gói khám
- Form đăng nhập dùng chung
- Test component trợ lý
- Gọi API phía frontend
- Router API chat
- API tư vấn viên
- API đăng ký, đăng nhập
- Cookie khách
- Test đồ thị agent
- Cấu hình shadcn
- Test tools agent
- Thiết kế agent trong spec
- Form và bộ lọc giao diện
- Vòng đời checkpoint
- Kiến trúc và quy tắc đặt lịch
- Cấu hình TypeScript
- RAG tài liệu chuẩn bị
- API gói khám
- Hàm phụ của đồ thị agent
- Seed người dùng và test auth
- Câu mẫu cờ đỏ
- Tài liệu tổng quan dự án
- Quyết định và ràng buộc của spec
- Docker Compose Postgres
- Khung chat nổi
- Luật cờ đỏ YAML
- Test cấu hình backend
- Tài liệu chuẩn bị (RAG)
- Deploy Vercel, Render, Neon
- Phụ thuộc frontend
- Trang chủ
- Logic trợ lý phía client
- Khởi tạo app FastAPI
- Xác thực JWT cookie
- Kế hoạch 4: bảng và service chat
- Test prompt
- Kế hoạch 4: node và prompt
- Schema DB và an toàn trong spec
- Provider trợ lý
- Node tools của đồ thị
- Tìm kiếm gói (tool)
- Test danh mục
- Kế hoạch 4: dựng đồ thị agent
- Migration Alembic
- Pool checkpoint Postgres
- Prompt và trạng thái agent
- Danh sách tin nhắn
- Trợ lý trên trang chủ
- Phụ thuộc dev frontend
- API bệnh viện
- Spike Gemini
- Dựng đồ thị agent
- Script seed và RAG
- Kế hoạch 4: tools và blocks
- Phụ thuộc test frontend
- Giới hạn đăng nhập sai
- Test cảnh báo tư vấn viên
- Script frontend
- API cảnh báo tư vấn viên
- Toán tử luật cờ đỏ
- Kế hoạch 4: cờ đỏ hai lớp
- ESLint
- Môi trường Alembic
- Chuẩn bị khám phụ khoa
- Proxy Next.js
- Icon file
- Icon globe
- Logo Next.js
- Logo Vercel
- Icon cửa sổ
- Dự án backend

## God Nodes (most connected - your core abstractions)
1. `get_settings()` - 45 edges
2. `PageSkeleton()` - 45 edges
3. `react` - 40 edges
4. `next` - 39 edges
5. `lucide-react` - 33 edges
6. `ConsultantView()` - 30 edges
7. `check()` - 29 edges
8. `Button()` - 28 edges
9. `new_conv()` - 28 edges
10. `ApiError` - 28 edges

## Surprising Connections (you probably didn't know these)
- `Tool search_packages` --semantically_similar_to--> `search_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `Tool create_booking` --semantically_similar_to--> `book()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/bookings.py
- `Tool compare_packages` --semantically_similar_to--> `compare_packages()`  [INFERRED] [semantically similar]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/packages.py
- `schemas.AlertOut` --references--> `User`  [INFERRED]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/models.py
- `test_chat_api.test_register_claims_guest_conversation()` --references--> `register()`  [INFERRED]
  docs/superpowers/plans/2026-11-21-plan-4-agent.md → backend/app/api/auth.py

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
- **Kho tài liệu chuẩn bị khám cho RAG** — backend_data_prep_docs_kham_phu_khoa, backend_data_prep_docs_ngay_kham, backend_data_prep_docs_nhin_an_va_lay_mau, backend_data_prep_docs_sieu_am, backend_data_prep_docs_x_quang [INFERRED 0.85]
- **Assistant safety layers enforcing the prohibitions** — docs_superpowers_specs_2026_11_21_mediflow_ai_design_safety_check, docs_superpowers_specs_2026_11_21_mediflow_ai_design_red_flags_yaml, docs_superpowers_specs_2026_11_21_mediflow_ai_design_check_symptoms_tool, docs_superpowers_specs_2026_11_21_mediflow_ai_design_urgent_response, docs_superpowers_specs_2026_11_21_mediflow_ai_design_pii_masking, docs_superpowers_specs_2026_11_21_mediflow_ai_design_output_guard, docs_superpowers_specs_2026_11_21_mediflow_ai_design_disclaimer [INFERRED 0.85]
- **Booking with explicit user confirmation (form and agent)** — docs_superpowers_specs_2026_11_21_mediflow_ai_design_create_booking_tool, docs_superpowers_specs_2026_11_21_mediflow_ai_design_postgres_saver, docs_superpowers_specs_2026_11_21_mediflow_ai_design_confirm_endpoint, docs_superpowers_specs_2026_11_21_mediflow_ai_design_shared_services, docs_superpowers_specs_2026_11_21_mediflow_ai_design_booking_rules, docs_superpowers_specs_2026_11_21_mediflow_ai_design_bookings_table [INFERRED 0.85]
- **Production deployment stack (Vercel → Render → Neon, US region)** — readme_vercel_frontend, readme_render_backend, readme_neon_postgres, readme_us_region_choice [EXTRACTED 1.00]

## Communities (92 total, 12 thin omitted)

### Community 0 - "Đặt và hủy lịch hẹn"
Cohesion: 0.05
Nodes (48): _check_slot(), create_booking(), book(), cancel(), checklist(), my_bookings(), raise_http(), Booking (+40 more)

### Community 1 - "Bộ dò cờ đỏ và che PII"
Cohesion: 0.05
Nodes (53): _flags(), _marks_optional(), _name_end(), redact(), _redact_names(), _clause_before(), detect(), evaluate_codes() (+45 more)

### Community 2 - "Fixture test và eval"
Cohesion: 0.06
Nodes (34): AgentContext, _check_pending_time(), Pacer, _remove_bookings(), run_scenario(), agent_with(), _make(), catalog() (+26 more)

### Community 3 - "Script smoke và kế hoạch 5, 6"
Cohesion: 0.06
Nodes (41): check_booking(), check_chat(), check_health(), check_me(), check_packages(), check_register(), _json(), main() (+33 more)

### Community 4 - "Output guard và test"
Cohesion: 0.07
Nodes (42): _after_last_connector(), _amount_patterns(), check(), _contains(), _decimal(), find_amounts(), find_package_codes(), _forbidden_sentences() (+34 more)

### Community 5 - "Trang app và trạng thái tải"
Cohesion: 0.12
Nodes (35): metadata, Page(), BookView(), metadata, Page(), metadata, Page(), CompareView() (+27 more)

### Community 6 - "Test API chat"
Cohesion: 0.10
Nodes (33): ai_tool(), _booking_call(), _BrokenAgent, limit(), new_conv(), say(), test_abandoned_booking_note_only_on_booking_call(), test_alert_saved_when_llm_fails() (+25 more)

### Community 7 - "Service chat: gửi tin, xác nhận"
Cohesion: 0.13
Nodes (23): MessageOut, TurnOut, abandon_pending(), _age(), agent_context(), _alerts_this_turn(), _cfg(), _close_turn() (+15 more)

### Community 8 - "Kế hoạch 1 và 3"
Cohesion: 0.08
Nodes (36): app.auth (JWT cookie, current_user, require_role), cancel_booking, services.catalog (search_packages, compare_packages), create_booking (SELECT FOR UPDATE, price snapshot), 7 business models (User, Hospital, Package, ServiceItem, PackageItem, TimeSlot, Booking), Ke hoach 1: Khoi tao du an + nen backend, list_available_slots, prep_checklist (+28 more)

### Community 9 - "Header, nút và Sheet"
Cohesion: 0.13
Nodes (24): CompareBar(), HospitalCard(), PackageCard(), ActiveNavLinks(), initial(), NavItem, NavLinks(), SiteHeader() (+16 more)

### Community 10 - "Định dạng và so sánh gói"
Cohesion: 0.13
Nodes (29): PackageDetailView(), CompareTable(), CATEGORY_ICON, CategoryIcon(), PackageIcon(), TAG_ICON, Disclaimer(), SectionTitle() (+21 more)

### Community 11 - "Tools tra cứu gói"
Cohesion: 0.11
Nodes (13): check_symptoms(), compare_packages(), _error(), get_available_slots(), get_package_details(), get_prep_checklist(), _json(), list_hospitals() (+5 more)

### Community 12 - "Cấu hình, LLM và eval"
Cohesion: 0.11
Nodes (13): get_chat_model(), get_embeddings(), get_settings(), main(), fresh_model_cache(), test_chat_model_has_timeout_and_few_retries(), login(), test_lock_ignores_email_case() (+5 more)

### Community 13 - "Mô hình DB và seed"
Cohesion: 0.10
Nodes (14): Base, ChatMessage, Conversation, _pk(), PrepChunk, ServiceItem, main(), topup() (+6 more)

### Community 14 - "API client và thẻ lịch hẹn"
Cohesion: 0.12
Nodes (22): shortWhen(), UrgentAlert(), useAuth(), BookingCard(), BookingSummary(), PrepChecklist(), SlotPicker(), AlertItem (+14 more)

### Community 15 - "Trang tư vấn viên và lịch hẹn"
Cohesion: 0.18
Nodes (20): BookingsView(), ConsultantView(), STATUS_ITEMS, Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader() (+12 more)

### Community 16 - "Schema hội thoại và API chat"
Cohesion: 0.12
Nodes (22): BookingIn, ConfirmIn, ConversationOut, ItemOut, MessageIn, PageContext, GET /api/conversations/{id}, POST /api/conversations (+14 more)

### Community 17 - "Danh mục gói khám"
Cohesion: 0.14
Nodes (19): Hospital, Package, ChecklistItem, CompareOut, CompareRow, _active_packages(), CatalogError, compare_packages() (+11 more)

### Community 18 - "Form đăng nhập dùng chung"
Cohesion: 0.14
Nodes (19): metadata, Page(), LoginView(), metadata, Page(), RegisterView(), Field(), invalid() (+11 more)

### Community 19 - "Test component trợ lý"
Cohesion: 0.08
Nodes (14): { apiMock, auth }, PENDING, Probe(), render(), turn, { apiMock, auth }, PENDING, slots (+6 more)

### Community 20 - "Gọi API phía frontend"
Cohesion: 0.12
Nodes (17): confirm(), cancel(), Alerts, AlertsPanel(), resolve(), STATUS_ITEMS, cancel(), inter (+9 more)

### Community 21 - "Router API chat"
Cohesion: 0.15
Nodes (9): me(), confirm(), create(), get(), _guest(), _raise(), send(), ChatError (+1 more)

### Community 22 - "API tư vấn viên"
Cohesion: 0.17
Nodes (8): alerts(), all_bookings(), cancel(), conversation(), resolve_alert(), Alert, AlertOut, ConsultantBookingOut

### Community 23 - "API đăng ký, đăng nhập"
Cohesion: 0.14
Nodes (12): login(), logout(), register(), LoginIn, RegisterIn, UserOut, guest.ensure_guest(), guest.parse_guest() (+4 more)

### Community 24 - "Cookie khách"
Cohesion: 0.17
Nodes (9): ensure_guest(), parse_guest(), read_guest(), sign_guest(), _signature(), claim_guest_conversations(), test_cannot_reuse_signature_for_other_id(), test_rejects_bad_cookie() (+1 more)

### Community 25 - "Test đồ thị agent"
Cohesion: 0.17
Nodes (20): run(), test_booking_interrupt_and_resume(), test_emergency_carries_to_next_turn(), test_emergency_from_tool_skips_other_calls(), test_emergency_skips_llm(), test_guard_keeps_message_id_and_hides_system_note(), test_guard_rewrites_once_then_falls_back(), test_one_booking_per_message() (+12 more)

### Community 26 - "Cấu hình shadcn"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 27 - "Test tools agent"
Cohesion: 0.22
Nodes (15): execute_tool_call(), call(), test_check_symptoms(), test_compare_and_errors(), test_create_booking_full_slot_without_interrupt(), test_create_booking_rejects_bad_slot_without_interrupt(), test_invalid_purpose_is_a_tool_error(), test_list_hospitals() (+7 more)

### Community 28 - "Thiết kế agent trong spec"
Cohesion: 0.14
Nodes (19): Plan 2: lõi an toàn, Plan 4: agent, LangGraph agent graph, agent node (LLM + tools), Agent state (messages, user_context, page_context, red_flag, turn_blocks), check_symptoms tool (red flag layer 2), compare_packages tool, Auto-attached disclaimer (+11 more)

### Community 29 - "Form và bộ lọc giao diện"
Cohesion: 0.18
Nodes (14): CITY_ITEMS, FILTER_KEYS, FilterSelect(), Key, PackageFilters(), PRICE_MAX, SelectContent(), SelectItem() (+6 more)

### Community 30 - "Vòng đời checkpoint"
Cohesion: 0.14
Nodes (8): close_checkpointer(), get_checkpointer(), lifespan(), _Pool, _Saver, test_app_shutdown_closes_checkpointer(), test_close_checkpointer_closes_pool_when_created(), test_close_checkpointer_does_not_open_a_pool()

### Community 31 - "Kiến trúc và quy tắc đặt lịch"
Cohesion: 0.16
Nodes (17): Frontend structure: (app) route group + taste-skill home page, Plan 1: khởi tạo và backend, Plan 3: giao diện đặt khám, Plan 5: trợ lý trên giao diện, Overall architecture (Next.js → FastAPI → Postgres/pgvector), Assistant auto-open on first visit (assistant_seen), Floating assistant panel, Auth: argon2 password hashing + JWT httpOnly cookie (+9 more)

### Community 32 - "Cấu hình TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 33 - "RAG tài liệu chuẩn bị"
Cohesion: 0.19
Nodes (7): Chunk, chunk_markdown(), search_prep_docs(), seed_prep_docs(), test_chunk_markdown_by_heading(), test_chunk_markdown_skips_empty_intro(), test_seed_and_search()

### Community 34 - "API gói khám"
Cohesion: 0.16
Nodes (7): compare_packages(), package_detail(), package_slots(), get_db(), SlotOut, Tool compare_packages, Tool get_available_slots

### Community 35 - "Hàm phụ của đồ thị agent"
Cohesion: 0.16
Nodes (10): output_guard(), safety_check(), _customer_texts(), finish_blocks(), flag_of(), guard_kwargs(), pending_reply(), message_text() (+2 more)

### Community 36 - "Seed người dùng và test auth"
Cohesion: 0.18
Nodes (7): verify_password(), User, seed_users(), test_register_sets_httponly_cookie_and_customer_role(), test_seed_users_creates_consultant(), test_seed_users_never_promotes_existing_customer(), models.Conversation

### Community 37 - "Câu mẫu cờ đỏ"
Cohesion: 0.12
Nodes (16): co_giat, dau_bung_du_doi, dau_keo_dai, dau_nguc, dot_quy, ho_keo_dai, kho_tho, khoi_u (+8 more)

### Community 38 - "Tài liệu tổng quan dự án"
Cohesion: 0.19
Nodes (16): Docker Desktop must be running (docker compose up -d), superpowers:executing-plans skill, graphify-out knowledge graph workflow, MediFlow-AI notes for Claude, Basic scope goals, MediFlow-AI design spec (Basic scope of VMEC-15), Implementation phases 0–6, Out of scope (deferred Advanced features) (+8 more)

### Community 39 - "Quyết định và ràng buộc của spec"
Cohesion: 0.16
Nodes (14): Daily chat quota (50 per user, 10 per guest, 200 all guests), Decisions made by Claude (for user review), Constraints (free LLM, swappable LLM, simulated data, Vietnamese), Main environment variables (.env.example), Gemini embedding API (gemini-embedding-2, 768 dims), Gemini 3.5 Flash-Lite, LangChain init_chat_model provider abstraction, prep_chunks table (vector embeddings) (+6 more)

### Community 40 - "Docker Compose Postgres"
Cohesion: 0.12
Nodes (16): environment, healthcheck, image, ports, volumes, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER (+8 more)

### Community 41 - "Khung chat nổi"
Cohesion: 0.24
Nodes (14): useAssistant(), AssistantWidget(), ChatPanel(), useMediaQuery(), BookingConfirm(), InlineLogin(), WelcomeMessage(), isLinkClick() (+6 more)

### Community 42 - "Luật cờ đỏ YAML"
Cohesion: 0.12
Nodes (15): accented_negations, exact, except, phrases, connectors, coordinators, negations, not_negations (+7 more)

### Community 43 - "Test cấu hình backend"
Cohesion: 0.19
Nodes (6): Settings, test_agent_tables_and_vector_extension(), test_conversation_needs_an_owner(), test_refuses_test_db_equal_to_dev_db(), test_rejected_secret_is_not_printed_in_error(), test_rejects_placeholder_or_short_secrets()

### Community 44 - "Tài liệu chuẩn bị (RAG)"
Cohesion: 0.13
Nodes (15): Chuẩn bị cho ngày khám, Đến sớm 15 phút, nghỉ ngơi, tránh rượu bia hôm trước, Giấy tờ cần mang (CCCD, thẻ BHYT, kết quả cũ, danh sách thuốc), Nhịn ăn và lấy máu xét nghiệm, Khi nhịn ăn: được uống nước lọc, không cà phê/trà/sữa/rượu bia, Nhịn ăn 8-10 tiếng cho xét nghiệm đường huyết và mỡ máu, Đang dùng thuốc: hỏi bác sĩ điều trị, không tự ngừng, Chuẩn bị siêu âm (+7 more)

### Community 45 - "Deploy Vercel, Render, Neon"
Cohesion: 0.21
Nodes (12): Plan 6: deploy, Production environment (Vercel → Render Oregon → Neon aws-us-west-2), Free tier limits at deploy time (Render, Neon, Vercel), Gemini user-location restriction (400 FAILED_PRECONDITION), Deploy section (Vercel + Render + Neon), Production environment variables (Render, Vercel), Free tier limits (checked 2026-12-07), Migration and seed to Neon from local machine (+4 more)

### Community 46 - "Phụ thuộc frontend"
Cohesion: 0.13
Nodes (14): frontend/AGENTS.md (nextjs-agent-rules), dependencies, @base-ui/react@^1.9.0, class-variance-authority@^0.7.1, cn@^0.5.2, date-fns@^4.4.0, lucide-react@^1.77.0, next@16.4.6 (+6 more)

### Community 47 - "Trang chủ"
Cohesion: 0.18
Nodes (12): Arrow(), Check(), css(), Home(), HOSPITALS, KIT, metadata, PRICES (+4 more)

### Community 48 - "Logic trợ lý phía client"
Cohesion: 0.19
Nodes (12): ASK_KEY, AUTO_OPEN_DELAY_MS, BLOCK_TYPES, ChatAction, chatReducer(), ChatState, EMPTY_CHAT, KVStore (+4 more)

### Community 49 - "Khởi tạo app FastAPI"
Cohesion: 0.15
Nodes (3): health(), _message(), validation_error()

### Community 50 - "Xác thực JWT cookie"
Cohesion: 0.19
Nodes (5): clear_auth_cookie(), create_access_token(), current_user(), optional_user(), set_auth_cookie()

### Community 51 - "Kế hoạch 4: bảng và service chat"
Cohesion: 0.25
Nodes (13): _enum(), llm.message_text(), Migration agent_tables, models.Alert, models.ChatMessage, models.PrepChunk, pgvector, rag.search_prep_docs() (+5 more)

### Community 52 - "Test prompt"
Cohesion: 0.26
Nodes (12): prompt(), test_always_answers_in_vietnamese(), test_corrects_wrong_price_from_customer(), test_no_red_flag_note_without_flag(), test_page_context(), test_page_context_looks_up_only_when_asked(), test_page_context_wins_over_earlier_packages(), test_profile_only_age_and_gender() (+4 more)

### Community 53 - "Kế hoạch 4: node và prompt"
Cohesion: 0.20
Nodes (13): graph.turn_input(), Node agent, Node output_guard, output_guard.DISCLAIMER, output_guard.SAFE_FALLBACK, prompts.system_prompt(), red_flags.SEE_DOCTOR_NOTE, schemas.PageContext (+5 more)

### Community 54 - "Schema DB và an toàn trong spec"
Cohesion: 0.19
Nodes (12): alerts table, Role-based authorization (customer / consultant), bookings table, chat_messages table, Consultant pages (bookings, red flag alerts, conversations), Database schema (SQLAlchemy 2.0 + Alembic), get_available_slots tool, PII masking (pii.py) (+4 more)

### Community 55 - "Provider trợ lý"
Cohesion: 0.23
Nodes (11): AppLayout(), viewport, Assistant, AssistantContext, AssistantProvider(), errorOf(), Stale, Turn (+3 more)

### Community 56 - "Node tools của đồ thị"
Cohesion: 0.17
Nodes (4): tools(), _ordered_calls(), turn_input(), _with_new_alerts()

### Community 57 - "Tìm kiếm gói (tool)"
Cohesion: 0.23
Nodes (4): _brief(), search_packages(), search_packages(), PackageSummary

### Community 58 - "Test danh mục"
Cohesion: 0.18
Nodes (3): test_city_filter_common_spellings(), test_city_filter_ignores_accents_and_case(), test_compare_errors()

### Community 59 - "Kế hoạch 4: dựng đồ thị agent"
Cohesion: 0.23
Nodes (11): Kế hoạch 4: Trợ lý AI ở backend (LangGraph + Gemini), checkpoint.get_checkpointer(), checkpoint.make_checkpointer(), fakes.FakeToolModel, graph.build_graph(), graph.get_agent(), LangGraph, test_chat_api.agent_with (+3 more)

### Community 60 - "Migration Alembic"
Cohesion: 0.24
Nodes (4): upgrade(), downgrade(), upgrade(), test_migration_creates_business_tables()

### Community 61 - "Pool checkpoint Postgres"
Cohesion: 0.20
Nodes (6): make_checkpointer(), psycopg_url(), test_checkpointer_survives_connections_closed_by_server(), test_idle_pool_closes_every_connection(), test_postgres_checkpointer_resumes_in_new_graph(), test_psycopg_url()

### Community 62 - "Prompt và trạng thái agent"
Cohesion: 0.23
Nodes (4): _page(), _profile(), system_prompt(), AgentState

### Community 63 - "Danh sách tin nhắn"
Cohesion: 0.26
Nodes (8): BlockView(), Note(), slots, MessageList(), ChatMessage, isKnownBlock(), richText(), slotChoiceMessage()

### Community 64 - "Trợ lý trên trang chủ"
Cohesion: 0.32
Nodes (11): HomeAskAssistant(), onSubmit(), HomeAssistantLauncher(), dismiss(), suggestionHref(), ASK_PAGE, markSeen(), MAX_MESSAGE_LENGTH (+3 more)

### Community 65 - "Phụ thuộc dev frontend"
Cohesion: 0.17
Nodes (12): devDependencies, tailwindcss@4.3.3, @types/node@^22.20.5, @types/react@^19, @types/react-dom@^19, typescript@^5, vitest@^5.1.1, tailwindcss (+4 more)

### Community 66 - "API bệnh viện"
Cohesion: 0.27
Nodes (5): hospital_detail(), list_hospitals(), HospitalDetailOut, HospitalOut, Tool list_hospitals

### Community 67 - "Spike Gemini"
Cohesion: 0.20
Nodes (3): Intake, main(), search_packages()

### Community 68 - "Dựng đồ thị agent"
Cohesion: 0.24
Nodes (4): build_graph(), agent(), prompt(), get_agent()

### Community 69 - "Script seed và RAG"
Cohesion: 0.20
Nodes (6): main(), seed_rag(), _upsert(), llm.get_embeddings(), rag.seed_prep_docs(), Tài liệu chuẩn bị prep_docs

### Community 70 - "Kế hoạch 4: tools và blocks"
Cohesion: 0.29
Nodes (8): Node tools, Node urgent_response, red_flags.EMERGENCY_MESSAGE, state.AgentContext, test_tools.test_tools_hide_ctx_from_llm(), Tool search_prep_docs, tools.execute_tool_call(), tools.TOOLS

### Community 71 - "Phụ thuộc test frontend"
Cohesion: 0.20
Nodes (9): tw-animate-css@^1.4.0, jsdom@^26.1.0, @tailwindcss/turbopack@4.3.3, name, private, version, jsdom, @tailwindcss/turbopack (+1 more)

### Community 72 - "Giới hạn đăng nhập sai"
Cohesion: 0.42
Nodes (3): LoginLimiter, test_limiter_blocks_after_max_failures_then_expires(), test_limiter_reset_clears_failures()

### Community 75 - "Script frontend"
Cohesion: 0.22
Nodes (9): scripts, build, dev, lint, start, test, Frontend README (Next.js bootstrapped with create-next-app), Deploy on Vercel (+1 more)

### Community 77 - "API cảnh báo tư vấn viên"
Cohesion: 0.38
Nodes (6): require_role(), GET /api/consultant/alerts, GET /api/consultant/conversations/{id}, POST /api/consultant/alerts/{id}/resolve, schemas.AlertOut, test_consultant_alerts.test_consultant_sees_and_resolves_alerts()

### Community 78 - "Toán tử luật cờ đỏ"
Cohesion: 0.33
Nodes (6): exact, except, not_after, phrases, still_if, any_of

### Community 79 - "Kế hoạch 4: cờ đỏ hai lớp"
Cohesion: 0.47
Nodes (5): symptom_code, Bộ hội thoại mẫu conversations.yaml, test_graph.test_symptom_tool_escalates(), Tool check_symptoms, tools.SymptomCode

### Community 80 - "ESLint"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.6, eslint, eslint-config-next

### Community 81 - "Môi trường Alembic"
Cohesion: 0.60
Nodes (3): run_migrations_offline(), run_migrations_online(), _url()

### Community 82 - "Chuẩn bị khám phụ khoa"
Cohesion: 0.67
Nodes (3): Chuẩn bị khám phụ khoa, 48 giờ trước khám: không quan hệ, thụt rửa, đặt thuốc âm đạo, Tránh kỳ kinh, khám sau sạch kinh 3-5 ngày

## Knowledge Gaps
- **31 isolated node(s):** `mediflow-backend`, `Plan 1 Task 1: Khung du an (Docker, uv, Next.js)`, `lib/assistant.ts (pure logic)`, `InlineLogin (LoginForm/RegisterForm compact)`, `resolveConversation` (+26 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 530 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **12 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `get_settings()` connect `Cấu hình, LLM và eval` to `API gói khám`, `Spike Gemini`, `Fixture test và eval`, `Script seed và RAG`, `Test API chat`, `Service chat: gửi tin, xác nhận`, `Test cấu hình backend`, `Mô hình DB và seed`, `Môi trường Alembic`, `Xác thực JWT cookie`, `Kế hoạch 4: bảng và service chat`, `API đăng ký, đăng nhập`, `Cookie khách`, `Kế hoạch 4: dựng đồ thị agent`, `Pool checkpoint Postgres`, `Vòng đời checkpoint`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **What connects `mediflow-backend`, `Plan 1 Task 1: Khung du an (Docker, uv, Next.js)`, `lib/assistant.ts (pure logic)` to the rest of the system?**
  _31 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Đặt và hủy lịch hẹn` be split into smaller, more focused modules?**
  _Cohesion score 0.05209397344228805 - nodes in this community are weakly interconnected._
- **Why does `Plan 1 Task 7: Spike Gemini (tool call, JSON, embedding)` connect `Kế hoạch 1 và 3` to `Spike Gemini`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `Bộ dò cờ đỏ và che PII` be split into smaller, more focused modules?**
  _Cohesion score 0.052349336057201226 - nodes in this community are weakly interconnected._
- **Should `Fixture test và eval` be split into smaller, more focused modules?**
  _Cohesion score 0.05505952380952381 - nodes in this community are weakly interconnected._
- **Should `Script smoke và kế hoạch 5, 6` be split into smaller, more focused modules?**
  _Cohesion score 0.056261343012704176 - nodes in this community are weakly interconnected._