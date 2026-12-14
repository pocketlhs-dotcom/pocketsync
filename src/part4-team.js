
/* ===== 디자인팀 보드 (C): 이현성 + 디자이너. 팀 단위 오더 · 현황 · 마감 · 특이사항 · 완료 ===== */
// A·B 보드와 달리 두 사람 공유가 아니라 팀 운영용이라 화면을 따로 둔다. 데이터는 같은 items/comments 컬렉션(board 'C').
const TEAM_ISSUES = {blocked: '막힘', risk: '일정 위험', check: '확인 필요'};
const TEAM_ISSUE_HINT = {blocked: '진행이 멈춰 있어요', risk: '마감을 못 맞출 수 있어요', check: '확인이 필요해요'};
const TEAM_TABS = {status: '팀 현황', orders: '오더', due: '마감', issues: '확인 요청 및 특이사항', report: '오늘의 업무보고', done: '완료', links: '링크모음'};
const ASK_TYPES = {confirm: '확인 요청', need: '자료 필요', feedback: '피드백 요청'};
function normAsk(d) { return {id: d.id, ask_type: ASK_TYPES[d.ask_type] ? d.ask_type : 'confirm', title: String(d.title || ''), body: String(d.body || ''), from: String(d.from || ''), from_id: String(d.from_id || ''), to: String(d.to || '모두'), task_id: String(d.task_id || ''), task_title: String(d.task_title || ''), reply_by: DATE_RE.test(d.reply_by || '') ? d.reply_by : '', state: d.state === 'done' ? 'done' : 'open', done_by: String(d.done_by || ''), done_at: String(d.done_at || ''), answer: String(d.answer || ''), created_at: String(d.created_at || ''), updated_at: String(d.updated_at || '')}; }
function normReport(d) { return {id: d.id, seat: String(d.seat || ''), name: String(d.name || ''), day: String(d.day || ''), lines: (Array.isArray(d.lines) ? d.lines : []).filter(l => l && String(l.text || '').trim()).map((l, i) => ({id: String(l.id || 'r' + i), text: String(l.text), task_id: String(l.task_id || ''), task_title: String(l.task_title || ''), check_id: String(l.check_id || ''), pct: l.pct === null || l.pct === undefined || l.pct === '' ? null : Math.max(0, Math.min(100, Math.round(Number(l.pct) || 0))), ...(Number(l.h) > 0 ? {h: Math.min(24, Math.round(Number(l.h) * 2) / 2)} : {})})), note: String(d.note || ''), next: String(d.next || ''), links: teamLinks(d.links), updated_at: String(d.updated_at || '')}; }
const teamDesigners = () => SEATS.filter(s => s.name !== ADMIN_NAME);
const teamJoint = () => teamDesigners().map(s => s.name).join('·');
// 담당: 디자이너 이름 | '함께'(디자이너 모두) | ''(미배정)
const teamWho = a => { const l = teamList(a); return !l.length ? '미배정' : l.length === teamNames().length ? '셋 다' : l.join('·'); };
// '모두' = 셋 다(이현성 포함), '함께' = 예전 값(디자이너 둘)
const teamNames = () => SEATS.map(s => s.name);
// 담당은 여러 명 가능: '이현성·강승연'처럼 이름을 '·'로 잇고, 셋 다면 '모두'. 예전 값 '함께'는 디자이너 둘.
const teamList = a => a === '모두' ? teamNames() : a === '함께' ? teamDesigners().map(s => s.name) : String(a || '').split('·').map(t => t.trim()).filter(Boolean);
const teamEncode = list => { const all = teamNames(), set = new Set(list), ord = all.filter(n => set.has(n)); return ord.length === all.length ? '모두' : ord.join('·'); };
const teamToggle = (a, v) => v === '' ? '' : v === '모두' ? (teamList(a).length === teamNames().length ? '' : '모두') : (l => teamEncode(l.includes(v) ? l.filter(n => n !== v) : [...l, v]))(teamList(a));
const teamOn = (a, v) => v === '' ? !teamList(a).length : v === '모두' ? teamList(a).length === teamNames().length : teamList(a).includes(v);
const teamHas = (x, name) => teamList(x.assignee).includes(name);
const teamLinks = v => (Array.isArray(v) ? v : []).filter(l => l && isHttpUrl(String(l.url || ''))).slice(0, 20).map((l, i) => ({id: String(l.id || 'l' + i), label: String(l.label || '').slice(0, 80), url: String(l.url), shared_by: String(l.shared_by || ''), shared_at: String(l.shared_at || '')}));
const TEAM_URL_RE = /(https?:\/\/[^\s<>()"']+[^\s<>()"'.,!?;:])/g;
// 글 속 주소를 눌러 열 수 있게.
function TeamText({text, class: cls = ''}) { const parts = String(text || '').split(TEAM_URL_RE); return html`<p class=${cx('tb-text', cls)}>${parts.map((p, i) => i % 2 ? html`<a key=${i} href=${safeLink(p)} target="_blank" rel="noreferrer">${p}</a>` : p)}</p>`; }
const teamUrlsIn = text => [...String(text || '').matchAll(TEAM_URL_RE)].map(m => m[1]);
// 댓글 아래 확인 · 좋아요 버튼. 누른 사람 이름이 옆에 보인다.
function TeamMarks({c, me, onMark}) {
 if (!onMark) return null;
 const m = c.marks || {check: [], like: []}, mine = k => m[k].includes(me.name);
 // A·B 사람(권중선 · 정규진)이 누른 것은 이현성과 누른 사람에게만 보인다(10-16).
 const ck = m.check.filter(n => teamSeesName(n, me)), lk = m.like.filter(n => teamSeesName(n, me));
 const who = [ck.length ? `확인 ${ck.join(', ')}` : '', lk.length ? `좋아요 ${lk.join(', ')}` : ''].filter(Boolean).join(' · ');
 return html`<div class="tb-marks"><button type="button" class=${cx('tb-mark check', mine('check') && 'on')} title=${ck.length ? `확인: ${ck.join(', ')}` : '확인했어요'} onClick=${() => onMark(c, 'check')}>${I('Check', 12)}${ck.length ? ck.length : '확인'}</button><button type="button" class=${cx('tb-mark like', mine('like') && 'on')} title=${lk.length ? `좋아요: ${lk.join(', ')}` : '좋아요'} onClick=${() => onMark(c, 'like')}>${I('Heart', 12)}${lk.length || ''}</button>${who && html`<small>${who}</small>`}</div>`;
}
// 댓글 · 확인 표시를 볼 수 있는 사람(10-16): A·B 사람이 디자인팀 탭에서 남긴 것은 이현성과 쓴 사람만 본다. 디자이너는 A·B를 몰라도 된다.
const teamSeesComment = (c, me) => !!me && (me.name === ADMIN_NAME || cPerson(c.author_name) || (!!me.id && c.author_id === me.id));
const teamSeesName = (n, me) => !!me && (me.name === ADMIN_NAME || cPerson(n) || n === me.name);
// 오늘의 업무보고 보기(11-03, 사용자 '강승연 · 안은지는 서로 못 보게, 이현성만' → '강승연은 팀장이라 안은지 것을 보고, 안은지는 강승연 것을 못 보게'):
// 이현성은 모두, 강승연(팀장)은 자기 것 + 안은지, 안은지는 자기 것만. 이현성 보고(쓴 날만 카드가 보임)는 그대로 모두에게, A·B 사람(디자인팀 탭)은 이현성 보고만.
// 판단은 자리 키(lhs · ksy · aej, 이름은 PS_C_SEATS). 데이터는 그대로(화면에서만): 카드 · 날짜 줄 숫자 · 작성 현황 달력 · 보고 댓글 · 링크모음 · 탭 숫자 · A·B 이현성 카드 '오늘 업무보고' 숫자.
const cSeatName = k => ((window.PS_C_SEATS || []).find(s => s.key === k) || {}).name || '';
const repCanSee = (seat, me) => { if (!me) return false; if (me.name === ADMIN_NAME || (!!me.id && seat === me.id)) return true; const n = cSeatName(seat); return n === ADMIN_NAME || (REP_SEES[me.name] || []).includes(n); };
const repSeatOfId = id => { const m = /^C-rep-([^-]+)-\d{4}-\d{2}-\d{2}$/.exec(String(id || '')); return m ? m[1] : ''; };
const repSeesComment = (c, me) => { const k = repSeatOfId(c.item_id); return !k || repCanSee(k, me); };
// 직책(11-03): 사람 카드 · 업무보고 카드 이름 옆 작은 표시.
const TEAM_ROLES = {'강승연': '팀장'};
const RoleTag = ({name}) => { const r = TEAM_ROLES[personName(String(name || '').trim())]; return r ? html`<span class="tb-role">${r}</span>` : null; };
const abNote = () => html`<em class="tb-c-ab" title="A·B 보드의 디자인팀 탭에서 남긴 댓글이에요. 디자인팀에는 보이지 않아요.">디자인팀에는 안 보여요</em>`;
// 디자이너 화면에서 보일 사람 이름: A·B 사람이면 이현성으로(이현성이 가져온 업무 · 링크라서).
const cBy = n => { const v = personName(String(n || '')); if (!v) return ''; return cSeenName(v) || ADMIN_NAME; };
// 디자이너 화면에서는 A·B에서 생긴 글(보드 이름 · 원본 · 연결 · 권중선 · 정규진)을 빼거나 바꾼다.
const AB_TRACE = /[AB] 보드|A·B|권중선|정규진|원본/;
const cSafeChange = t => { const s = String(t || '').replace(/^[AB] 보드에서\s*/, ''); return !s || AB_TRACE.test(s) || /^(보냄|불러옴|연결 끊음)$/.test(s) ? '' : s; };
// 업무 상세 맨 아래 한 줄(등록 · 최근 바뀐 것).
const teamMeta = x => { const hide = cOnly(), by = hide ? cBy(x.updated_by_name) : x.updated_by_name, ch = hide ? cSafeChange(x.last_change) : x.last_change; return `${hide ? cBy(x.author_name) : x.author_name} 등록 · ${fullTime(x.created_at)}${ch ? ` · 최근: ${by} ${ch}` : ''}`; };
// 프로필 사진: avatars 컬렉션(C~자리, board 'C')에 128px로 줄인 이미지를 저장한다.
function Av({name, mini = false, editable = false, onPick, busy = false}) {
 const url = teamAvatars.map[name] || '', inner = url ? html`<img src=${url} alt="" />` : String(name || '?').slice(0, 1);
 if (!editable) return html`<span class=${cx('avatar', mini && 'mini', url && 'has-img')}>${inner}</span>`;
 return html`<label class=${cx('avatar av-edit', mini && 'mini', url && 'has-img')} title="프로필 사진 바꾸기">${inner}<span class="av-cam">${I('Pencil', 11)}</span><input type="file" accept="image/*" hidden disabled=${busy} onChange=${e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) onPick(f); }} /></label>`;
}
function shrinkImage(file, size = 128) {
 return new Promise((resolve, reject) => {
  if (!/^image\//.test(file.type)) { reject(new Error('이미지 파일을 골라 주세요.')); return; }
  const r = new FileReader(); r.onerror = () => reject(new Error('파일을 읽지 못했어요.'));
  r.onload = () => { const img = new Image(); img.onerror = () => reject(new Error('이미지를 열지 못했어요.')); img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; const ctx = c.getContext('2d'), m = Math.min(img.width, img.height); ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size); resolve(c.toDataURL('image/jpeg', 0.85)); }; img.src = r.result; };
  r.readAsDataURL(file);
 });
}
function normTeam(d) {
 const b = normItem(d);
 return {...b, assignee: String(d.assignee || ''), topic_label: String(d.topic_label || ''), src_board: String(d.src_board || ''), src_id: String(d.src_id || ''), src_title: String(d.src_title || ''), issue: TEAM_ISSUES[d.issue] ? d.issue : '', issue_note: String(d.issue_note || ''), issue_at: String(d.issue_at || ''), issue_by: String(d.issue_by || ''), src_body: String(d.src_body || ''), src_checks: normChecklist(d.src_checks), src_links: teamLinks(d.src_links), src_synced_at: String(d.src_synced_at || ''), start_on: DATE_RE.test(d.start_on || '') ? d.start_on : '', spec: normChecklist(d.spec).map(c => ({id: c.id, text: c.text, done: c.done})), issue_log: (Array.isArray(d.issue_log) ? d.issue_log : []).filter(h => h && h.resolved_at).map(h => ({issue: TEAM_ISSUES[h.issue] ? h.issue : 'check', note: String(h.note || ''), by: String(h.by || ''), at: String(h.at || ''), resolved_by: String(h.resolved_by || ''), resolved_at: String(h.resolved_at), how: String(h.how || '')})), history: (Array.isArray(d.history) ? d.history : []).filter(h => h && h.at).map(h => ({at: String(h.at), by: String(h.by || ''), text: String(h.text || ''), kind: String(h.kind || ''), from: h.from === undefined ? null : String(h.from), to: h.to === undefined ? null : String(h.to), note: String(h.note || '')})), handoffs: (Array.isArray(d.handoffs) ? d.handoffs : []).filter(h => h && h.at).map(h => ({at: String(h.at), by: String(h.by || ''), from: String(h.from || ''), to: String(h.to || ''), note: String(h.note || '')})), out_links: (Array.isArray(d.out_links) ? d.out_links : []).filter(o => o && ['A', 'B'].includes(o.board) && o.id).map(o => ({board: o.board, id: String(o.id), at: String(o.at || '')})), link_vis: Array.isArray(d.link_vis) ? d.link_vis.filter(b => b === 'A' || b === 'B') : null, lhs_seen: String(d.lhs_seen || ''), due0: DATE_RE.test(d.due0 || '') ? d.due0 : '', due_log: (Array.isArray(d.due_log) ? d.due_log : []).filter(h => h && h.at).slice(-30).map(h => ({from: DATE_RE.test(h.from || '') ? h.from : '', to: DATE_RE.test(h.to || '') ? h.to : '', at: String(h.at), by: String(h.by || ''), side: DUE_SIDES[h.side] ? h.side : '', tags: Array.isArray(h.tags) ? h.tags.map(String).slice(0, 6) : [], note: String(h.note || '').slice(0, 200)})), due_chg_by: String(d.due_chg_by || ''), due_chg_at: String(d.due_chg_at || ''), due_seen: String(d.due_seen || ''), meetings: normMeets(d.meetings), rounds: normRounds(d.rounds), ck_done: normCkDone(d.ck_done), round_by: String(d.round_by || ''), round_at: String(d.round_at || ''), round_seen: String(d.round_seen || ''), work_days: Number(d.work_days) > 0 ? Math.round(Number(d.work_days) * 2) / 2 : 0, work_note: String(d.work_note || ''), work_at: String(d.work_at || ''), work_by: String(d.work_by || ''), work_start: DATE_RE.test(d.work_start || '') ? d.work_start : '', work_end: DATE_RE.test(d.work_end || '') ? d.work_end : '', work_delay: String(d.work_delay || ''), work_delay_tags: Array.isArray(d.work_delay_tags) ? d.work_delay_tags.map(String).slice(0, 10) : [], time_log: normTimeLog(d.time_log)};
}
const teamByDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999') || ({critical: 0, urgent: 1, share: 2}[a.priority] - {critical: 0, urgent: 1, share: 2}[b.priority]) || String(a.created_at || '').localeCompare(String(b.created_at || ''));
// 팀 현황 순서: 손으로 정한 순서(prio_no) 먼저, 나머지는 미배정 먼저 · 마감순.
// 순서: 아직 손으로 순서를 정하지 않은 업무(새로 만든 것 포함)가 맨 위, 최근 만든 것부터. 그 아래는 끌어서 정한 순서.
const teamOrder = (a, b) => (Number(!!a.prio_no) - Number(!!b.prio_no)) || (!a.prio_no ? String(b.created_at || '').localeCompare(String(a.created_at || '')) : a.prio_no - b.prio_no);
// 착수 예정: 예정 상태일 때만 의미가 있다.
const teamStartLabel = x => { if (!x.start_on || x.status !== 'todo') return ''; const n = Math.round((Date.parse(x.start_on + 'T00:00:00+09:00') - Date.parse(today() + 'T00:00:00+09:00')) / 864e5); return n < 0 ? `착수 ${-n}일 지남` : n === 0 ? '오늘 착수' : n === 1 ? '내일 착수' : `${shortDate(x.start_on)} 착수`; };
const teamLate = x => x.status !== 'done' && x.due && x.due < today();
// 일정 지연(11-04): 마감 지난 남은 업무 중 보류가 아닌 것만 빨간 카드 · '지연' 숫자. 보류는 마감이 지났어도 회색(모노톤).
const teamDelayed = x => teamLate(x) && x.status !== 'hold';
// 마감 조정(11-10, 사용자 '일정 조율 · 마감 연장이 자주 생기는데 어떻게 정리?' → 선택: 늦출 때 누구 사정 + 사유 칩 · '조율 중' 표시는 두지 않음 ·
// KPI는 실제 작업 시간 기준(마감 조정은 기록 · 표시만) · 디자이너가 바꾸면 바로 반영 + 이현성 화면에 '마감 변경' 표시).
// due0 = 처음 마감(지우지 않음), due_log = 바뀐 이력 {from, to, at, by, side, tags, note}(최근 30개), due_chg_by/at = 디자이너가 바꾼 때, due_seen = 이현성이 본 때.
const DUE_SIDES = {client: '클라이언트 요청', scope: '범위 변경', internal: '내부 사정', etc: '기타'};
const DUE_TAGS = ['추가 작업 필요', '자료 회신 지연', '피드백 지연', '수정 반복', '다른 업무 우선', '일정 재조율']; // '추가 작업 필요' 11-17 사용자 요청
const dueMoves = x => (x.due_log || []).filter(h => h.from && h.to && h.from !== h.to);
const dueFirst = x => x.due0 || ((x.due_log || []).find(h => h.from) || {}).from || x.due || '';
const dueWhy = h => [DUE_SIDES[h.side], ...(h.tags || [])].filter(Boolean).join(' · ');
const dueStep = h => `${shortDate(h.from)} → ${h.to ? shortDate(h.to) : '없음'}${dueWhy(h) ? ` (${dueWhy(h)})` : ''}`;
const teamDueNew = x => !!x.due_chg_by && x.due_chg_by !== ADMIN_NAME && (!x.due_seen || x.due_seen < x.due_chg_at) && x.status !== 'done';
const TeamDueTag = ({x}) => { const h = dueMoves(x).slice(-1)[0]; return html`<span class="tb-duechg" title=${`${x.due_chg_by}님이 마감을 바꿈${h ? ` · ${dueStep(h)}` : ''}${h && h.note ? ` · ${h.note}` : ''} · 열어 보면 사라져요`}>${I('CalendarClock', 11)}마감 변경</span>`; };
// '지연중' 표시(11-04): 일정 지연 업무는 NEW처럼 제목 바로 옆에 작은 빨간 태그(업무 리스트 · 사람 카드 · 마감 탭 · 오더, C · A·B · 디자인팀 탭).
const TeamLateTag = ({x}) => html`<span class="tb-late-tag" title=${`마감 ${shortDate(x.due)} · ${dDay(x.due).label}`}>지연중</span>`;
function teamClock(iso) { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('ko-KR', {timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false}); }
function teamDay(d) { const t = today(); return d === t ? '오늘' : d === offsetDate(t, -1) ? '어제' : d === offsetDate(t, 1) ? '내일' : `${shortDate(d)} (${'일월화수목금토'[new Date(d + 'T12:00:00Z').getUTCDay()]})`; }
// A 원본에 남기는 C 진행 상황(이현성만 A에 쓸 수 있다).
const teamLinkOf = x => ({id: x.id, status: x.status, progress: x.progress || 0, assignee: teamWho(x.assignee), due: x.due || '', issue: x.issue || '', at: x.updated_at || nowIso()});
// A·B로 보낼 때 문서가 놓일 보드: 이현성 혼자 업무로 A에 보내면 A·B 공통('all'), 그 밖에는 고른 보드(A·B 보드에서 만드는 규칙과 같다).
const sendBoardOf = (board, who) => who === 'me' && board === 'A' ? 'all' : board;
const boardsSeen = b => b === 'all' ? ['A', 'B'] : [b];
// 이 C 업무가 이미 보이는 보드: 연결 맞추기가 적어 둔 link_vis, 아직 없으면 연결 정보로 짐작.
const linkVisOf = x => x.link_vis || [...new Set([...((x.src_board === 'A' || x.src_board === 'B') && x.src_id ? [x.src_board] : []), ...x.out_links.map(o => o.board)])];

function TeamBoard() {
 const meKey = window.PS_SEAT || '', me = {id: meKey, name: (SEATS.find(s => s.key === meKey) || {}).name || ''};
 const isAdmin = me.name === ADMIN_NAME;
 const [asks, setAsks] = useState([]), [reports, setReports] = useState([]), [avatars, setAvatars] = useState({}), [meet, setMeet] = useState(null);
 // 미팅 기록(12-14): mnotes 컬렉션(board 'C'). mnErr 'rules' = 규칙에서 막힘, 'error' = 그 밖의 오류.
 const [mnotes, setMnotes] = useState([]), [mnErr, setMnErr] = useState('');
 teamAvatars.map = avatars;
 const [db, setDb] = useState(null), [items, setItems] = useState([]), [allComments, setComments] = useState([]), [loading, setLoading] = useState(true), [busy, setBusy] = useState(false);
 // 하루 합계(11-09, 최대 12h)를 어느 칸에서든 계산하려고 지금 업무 · 업무보고를 넣어 둔다.
 TL_POOL = {tasks: items, reps: reports};
 // A·B 사람(권중선 · 정규진)이 디자인팀 탭에서 남긴 댓글은 이현성과 쓴 사람만 본다(10-16). 디자이너 화면에서는 빠진다.
 const comments = useMemo(() => allComments.filter(c => teamSeesComment(c, me) && repSeesComment(c, me)), [allComments, me.id, me.name]);
 const shownReports = useMemo(() => reports.filter(r => repCanSee(r.seat, me)), [reports, me.id, me.name]);
 // 이현성: 'A·B 정리'에 쓸 A·B 업무(디자이너는 구독하지 않음).
 const [abRows, setAbRows] = useState(null);
 useEffect(() => { if (!isAdmin || typeof window.PS_WATCH_AB_TASKS !== 'function') return; return window.PS_WATCH_AB_TASKS(rows => setAbRows(rows), () => setAbRows([])); }, [isAdmin]);
 // 프로젝트 비용(11-09, 사용자 '나만 볼 수 있게 플젝별 비용 입력 · 최종 KPI 계산식에서 판단'): {업무 id: {amount, note}}.
 // 업무 문서가 아니라 costs 컬렉션(board 'P')에 따로 둔다 — 디자이너 화면은 구독하지 않고, 규칙상으로도 이현성만 읽는다. err 'rules' = 규칙에 'P'가 아직 없음.
 const costOn = isAdmin && typeof window.PS_WATCH_COSTS === 'function';
 const [costs, setCosts] = useState({}), [costErr, setCostErr] = useState('');
 const [costTry, setCostTry] = useState(0);
 useEffect(() => { if (!costOn) return; return window.PS_WATCH_COSTS(m => { setCosts(m); setCostErr(''); }, e => setCostErr(e && e.code === 'permission-denied' ? 'rules' : 'error')); }, [costOn, costTry]);
 async function saveCost(x, v) {
  const cur = costs[x.id] || {amount: 0, note: ''}, next = {amount: 'amount' in v ? v.amount : cur.amount, note: 'note' in v ? v.note : cur.note || ''};
  if (next.amount === cur.amount && next.note === (cur.note || '')) return;
  setBusy(true);
  try { await window.PS_SET_COST(x.id, {...next, title: x.title}); toast.success(next.amount === cur.amount && next.note !== (cur.note || '') ? (next.note ? '비용 메모를 저장했어요.' : '비용 메모를 지웠어요.') : next.amount ? `비용 ${wonText(next.amount)}을 저장했어요.` : '비용을 지웠어요.'); }
  catch (e) { console.warn('cost save', e && e.code); if (e && e.code === 'permission-denied') { setCostErr('rules'); toast.error("비용은 Firebase 규칙에서 이현성 줄에 'P'를 넣어야 저장돼요."); } else toast.error(friendlyError(e)); }
  finally { setBusy(false); }
 }
 const costKit = costOn ? {costs, err: costErr, onSave: saveCost, retry: () => { setCostErr(''); setCostTry(n => n + 1); }} : null;
 const [tab, setTab] = useState(() => { let v = 'status'; try { v = localStorage.getItem('ps.teamTab') || 'status'; } catch {} return TEAM_TABS[v] ? v : 'status'; });
 const [stab, setStab] = useState(() => { try { return localStorage.getItem('ps.teamStatusTab') || 'doing'; } catch { return 'doing'; } });
 const pickStab = v => { setStab(v); try { localStorage.setItem('ps.teamStatusTab', v); } catch {} };
 const [handoff, setHandoff] = useState(null), [sel, setSel] = useState(null), [importOpen, setImportOpen] = useState(false), [who, setWho] = useState('all'), [menu, setMenu] = useState(false);
 useEffect(() => { try { localStorage.setItem('ps.teamTab', tab); } catch {} }, [tab]);
 useEffect(() => {
  let un = [], dead = false;
  (async () => {
   const d = await useCapability('db'); if (dead || !d) return; setDb(d);
   un.push(d.collection('items').onSnapshot(s => { const raw = s.docs.map(x => ({id: x.id, ...x.data()})); setItems(raw.filter(x => x.kind === 'task').map(normTeam)); setAsks(raw.filter(x => x.team_type === 'ask').map(normAsk)); setReports(raw.filter(x => x.team_type === 'report').map(normReport)); setMeet(raw.find(x => x.id === 'C-meet-lhs' && x.team_type === 'meeting') || null); setLoading(false); }, e => { console.error('team items', e); setLoading(false); toast.error(friendlyError(e)); }));
   un.push(d.collection('avatars').onSnapshot(s => { const m = {}; s.docs.forEach(x => { const v = x.data() || {}; if (v.name && v.url) m[v.name] = v.url; }); setAvatars(m); }, e => console.error('team avatars', e)));
   un.push(d.collection('comments').onSnapshot(s => setComments(s.docs.map(x => { const v = x.data() || {}; return {...normComment({id: x.id, ...v}), marks: normMarks(v.marks)}; })), e => console.error('team comments', e)));
   un.push(d.collection('mnotes').onSnapshot(s => { setMnotes(s.docs.map(x => normNote({id: x.id, ...x.data()})).sort(noteOrder)); setMnErr(''); }, e => { console.warn('team mnotes', e && e.code); setMnErr(e && e.code === 'permission-denied' ? 'rules' : 'error'); }));
  })();
  return () => { dead = true; un.forEach(f => { try { f(); } catch {} }); };
 }, []);
 const stamp = () => ({updated_at: nowIso(), updated_by: me.id, updated_by_name: me.name});
 // 최종 완료 창(11-05): {x, mode('done' | 'edit'), res} — 작업일 · 히스토리를 받아 Promise로 돌려준다(취소 = null).
 const [finalAsk, setFinalAsk] = useState(null), [dueAsk, setDueAsk] = useState(null);
 const askDue = (x, from, to) => new Promise(res => setDueAsk({x, from, to, res}));
 const askFinal = (x, mode) => new Promise(res => setFinalAsk({x, mode, res}));
 // 완료한 뒤 작업일 · 히스토리 적기 · 고치기(이현성만). 업무 수정 시각 · 기록은 건드리지 않는다(디자이너 화면에 '수정'으로 안 뜨게).
 async function editWork(x) { const f = await askFinal(x, 'edit'); if (!f) return; const moved = f.work_end && f.work_end !== inSeoul(doneAt(x)) ? {done_at: atDay(f.work_end, doneAt(x))} : {}; await run(() => db.doc('items/' + x.id).update({...f, ...moved, work_at: nowIso(), work_by: me.name}), '최종 완료 기록을 저장했어요.'); }
 async function run(fn, ok) { setBusy(true); try { const r = await fn(); if (ok) toast.success(ok); return r; } catch (e) { console.error('team save', e); toast.error(friendlyError(e)); throw e; } finally { setBusy(false); } }
 // A 원본의 C 진행 표시 갱신(이현성일 때만; 디자이너는 A에 쓸 수 없다).
 const linkTargets = x => [...(x.src_id ? [x.src_id] : []), ...(x.out_links || []).map(o => o.id)];
 // 연결을 끊거나 C 업무를 지울 때 A·B 쪽 표시와 맞춤 기준(c_sync)을 지운다. 평소 맞추기는 플랫폼의 watchTeamLinks가 한다.
 async function clearLinks(x) { if (!isAdmin) return; for (const id of linkTargets(x)) { try { await db.doc('items/' + id).update({c_link: null, c_sync: null}); } catch (e) { console.error('link', e); } } }
 // 이현성: C 업무를 A·B 보드로 보낸다. 보낸 업무는 지금 C 상태(상태 · 진행률 · 세부 업무 · 시작일)로 만들고, 이후는 연결 맞추기가 양쪽을 같게 둔다. C 쪽에는 out_links로 남긴다.
 async function sendTo(x, board, who) {
  const id = uuid(), now = nowIso(), partner = board === 'A' ? '권중선' : '정규진';
  const assignee = who === 'me' ? ADMIN_NAME : who === 'partner' ? partner : '함께';
  const boardField = sendBoardOf(board, who);
  const doc = {kind: 'task', title: x.title, body: x.body || '', due: x.due || '', priority: x.priority, status: x.status, progress: x.progress || 0, checklist: normChecklist(x.checklist), start_on: x.start_on || '', assignee, day: today(), topic_id: '', topic_label: '', topic_map: {}, share_all: false, links: teamLinks(x.links), category: 'work', ack: false, start: '', end: '', pinned: false, pinned_by: '', pinned_at: '', prio_no: 0, req: assignee === partner ? 'pending' : '', req_at: assignee === partner ? now : '', req_reply: '', ref_id: '', reply_by: '', collab: '', demo: 0, board: boardField, home: board, c_link: teamLinkOf(x), author_id: me.id, author_name: me.name, created_at: now, updated_at: now, updated_by: me.id, updated_by_name: me.name, last_change: '디자인팀 보드에서 보냄', done_at: x.status === 'done' ? (x.done_at || now) : '', plan_day: ''};
  await run(async () => { await db.doc('items/' + id).set(doc); await db.doc('items/' + x.id).update({out_links: [...(x.out_links || []), {board, id, at: now}]}); }, `${board} 보드 : ${partner}에 보냈어요.`);
 }
 async function patch(x, fields, change) {
  const next = {...fields}, preWhy = fields.__why || null;
  delete next.__why;
  // 마감 조정 기록(11-10): 처음 마감(due0)은 남기고, 바뀔 때마다 due_log에 쌓는다. 늦출 때는 누구 사정 · 사유를 묻고, 취소하면 바꾸지 않는다.
  if ('due' in fields && (fields.due || '') !== (x.due || '')) {
   const from = x.due || '', to = fields.due || '';
   let why = preWhy; // 차수 시작 창처럼 사정 · 메모를 이미 받은 경우(11-17)는 다시 묻지 않는다.
   if (!why && from && to && to > from && x.status !== 'done') { why = await askDue(x, from, to); if (!why) return false; }
   if (!x.due0 && (from || to)) next.due0 = from || to;
   if (from) next.due_log = [...(x.due_log || []), {from, to, at: nowIso(), by: me.name, side: why ? why.side : '', tags: why ? why.tags : [], note: why ? why.note : ''}].slice(-30);
   if (from && !isAdmin) { next.due_chg_by = me.name; next.due_chg_at = nowIso(); }
   if (isAdmin) next.due_seen = nowIso();
   if (why && change && !preWhy) change = `${change} (${[DUE_SIDES[why.side], ...why.tags].join(' · ')})`;
   // 마감을 늦추는 이유 창에서 '범위가 늘어 n차로 올리기'를 켰으면 차수도 함께 올린다(11-17).
   if (why && why.round && !('rounds' in fields)) {
    const n = roundNow(x) + 1;
    next.rounds = [...(x.rounds || []), {n, day: today(), at: nowIso(), by: me.name, side: why.side, note: String(why.note || (why.tags || []).join(' · ')).slice(0, 120), due_from: from, due_to: to, prev_done: '', prev_end: '', prev_days: 0}].slice(-30);
    if (change) change = `${n}차 시작 · ${change}`;
   }
  }
  // 차수를 올리면(11-17): 디자이너가 올렸을 때 이현성 화면에 '차수 추가' 표시, 이현성이 올리면 본 것으로.
  if ('rounds' in next) { if (!isAdmin) { next.round_by = me.name; next.round_at = nowIso(); } else next.round_seen = nowIso(); }
  if ('progress' in next) Object.assign(next, progressFields(x, next.progress));
  // 최종 완료(11-05, 사용자 '완료 전에 며칠 걸렸는지 적게 · 필요하면 히스토리도 · 최종 완료는 이현성만 봄'): 이현성이 완료로 바꿀 때 작업일(꼭) · 히스토리 메모.
  // 취소하면 완료하지 않음(세부 업무 체크 · 진행률로 완료가 될 때는 그 변경만 저장). 디자이너가 완료하면 묻지 않고, 이현성이 완료 탭 · 상세에서 나중에 적는다.
  if (isAdmin && next.status === 'done' && x.status !== 'done' && !('work_days' in fields)) {
   const f = await askFinal(x, 'done');
   if (f) Object.assign(next, f, {work_at: nowIso(), work_by: me.name});
   else if (fields.status === 'done') return false;
   else delete next.status;
  }
  const status = next.status || x.status;
  if (status === 'done' && x.status !== 'done') { next.done_at = nowIso(); if (!('progress' in fields)) next.progress = 100; }
  // 최종 종료일을 오늘이 아닌 날로 적었으면 완료 시각의 날짜도 그날로(완료 탭 날짜 · 달 · 제때 계산이 같은 기준).
  if (next.work_end && next.done_at && next.work_end !== inSeoul(next.done_at)) next.done_at = atDay(next.work_end, next.done_at);
  if (status !== 'done' && x.status === 'done') next.done_at = '';
  // 팀원이 추가한 업무를 이현성이 고치면 '새로' 표시도 지운다.
  if (isAdmin && teamByMember(x) && !x.lhs_seen) next.lhs_seen = nowIso();
  // 진행 중이 되면 시작일을 남긴다(비었거나 미래로 잡혀 있었을 때). 타임라인 막대의 시작점.
  if (next.status === 'doing' && x.status !== 'doing' && !('start_on' in fields) && (!x.start_on || x.start_on > today())) next.start_on = today();
  // 특이사항을 해결로 닫으면 해결 기록(issue_log)에 남긴다.
  if ('issue' in fields && !fields.issue && x.issue) next.issue_log = [...(x.issue_log || []), {issue: x.issue, note: x.issue_note, by: x.issue_by, at: x.issue_at, resolved_by: me.name, resolved_at: nowIso(), how: String(fields.issue_how || '')}].slice(-50);
  delete next.issue_how;
  if (change) {
   const f = next.handoffs ? 'handoff' : 'rounds' in next ? 'round' : 'assignee' in fields ? 'assign' : 'status' in fields ? 'status' : 'due' in fields ? 'due' : 'priority' in fields ? 'priority' : 'checklist' in fields ? 'check' : 'spec' in fields ? 'spec' : 'start_on' in fields ? 'start' : 'issue' in fields ? 'issue' : 'progress' in fields ? 'progress' : 'links' in fields ? 'link' : 'title' in fields ? 'title' : 'body' in fields ? 'body' : 'meetings' in fields ? 'meet' : '';
   const fmt = {assign: v => teamWho(v), status: v => statuses[v] || v, due: v => v ? shortDate(v) : '없음', priority: v => taskPriorities[v] || v, progress: v => `${v || 0}%`, title: v => v};
   const ft = fmt[f] ? {from: fmt[f](f === 'assign' ? x.assignee : x[f]), to: fmt[f](f === 'assign' ? next.assignee : f === 'progress' ? next.progress : next[f])} : {};
   const ho = next.handoffs ? next.handoffs[next.handoffs.length - 1] : null;
   next.history = [...(x.history || []), {at: nowIso(), by: me.name, text: change, kind: f, ...ft, ...(ho ? {from: ho.from, to: ho.to, note: ho.note} : {})}].slice(-200);
  }
  await run(() => db.doc('items/' + x.id).update({...next, ...stamp(), last_change: change || ''}));
 }
 async function create(draft) {
  const id = uuid(), now = nowIso();
  // A에서 불러올 때는 상태 · 진행률 · 시작일 · 세부 업무(id 포함)를 원본 그대로 가져와 처음부터 A와 같게 둔다(연결 맞추기 기준).
  const imp = !!draft.src_id, st0 = statuses[draft.status] && (imp || draft.status === 'doing') ? draft.status : 'todo', cl0 = imp ? normChecklist(draft.checklist) : normChecklist(draft.checklist).map(c => ({...c, id: newCheckId()}));
  const doc = {kind: 'task', title: draft.title, body: draft.body || '', due: draft.due || '', priority: draft.priority || 'share', status: st0, progress: imp && draft.progress !== undefined ? Math.max(0, Math.min(100, Math.round(Number(draft.progress) || 0))) : cl0.length ? checkStat({checklist: cl0}).pct : 0, checklist: cl0, start_on: DATE_RE.test(draft.start_on || '') ? draft.start_on : '', assignee: draft.assignee || '', day: today(), topic_id: '', topic_label: draft.topic_label || '', src_board: draft.src_board || '', src_id: draft.src_id || '', src_title: draft.src_title || '', src_body: draft.src_body || '', src_checks: normChecklist(draft.src_checks), src_links: teamLinks(draft.src_links), src_synced_at: draft.src_id ? now : '', spec: [], issue: '', issue_note: '', issue_at: '', issue_by: '', links: teamLinks(draft.links), category: 'work', ack: false, start: '', end: '', pinned: false, prio_no: 0, req: '', demo: 0, board: 'C', home: 'C', author_id: me.id, author_name: me.name, created_at: now, updated_at: now, updated_by: me.id, updated_by_name: me.name, last_change: draft.src_id ? 'A 보드에서 불러옴' : (draft.via || '오더'), done_at: st0 === 'done' ? (draft.done_at || now) : '', history: [{at: now, by: me.name, text: draft.src_id ? 'A 보드에서 불러옴' : '등록', kind: 'create'}], handoffs: []};
  await db.doc('items/' + id).set(doc);
  if (isAdmin && doc.src_board && doc.src_id) { try { await db.doc('items/' + doc.src_id).update({c_link: teamLinkOf({...doc, id})}); } catch (e) { console.error('link A', e); } }
  return id;
 }
 async function checklistAct(x, act) {
  const snap = await db.doc('items/' + x.id).get(); if (!snap.exists) throw new Error('이미 삭제된 업무예요.');
  // 업무에 바로 적은 시간(11-09, 업무보고에서 세부 업무 없이 업무만 고른 줄): 업무 문서 time_log.
  if ((act.type === 'tlog' || act.type === 'ttotal') && !act.cid) {
   const d0 = snap.data() || {}, log = act.type === 'ttotal' ? tlSetTotal(d0.time_log, act.name, act.total, act.today || today()) : tlSetDay(d0.time_log, act.name, act.day, act.h);
   await patch(x, {time_log: log}, `업무 시간 · ${act.name} ${fmtH(act.type === 'ttotal' ? act.total : act.h)}`); return;
  }
  let list = normChecklist((snap.data() || {}).checklist);
  const before = list;
  if (act.type === 'toggle') list = list.map(c => c.id === act.cid ? {...c, done: !!act.done, pct: act.done ? 100 : 0} : c);
  else if (act.type === 'pct') list = list.map(c => c.id === act.cid ? {...c, pct: act.pct, done: act.pct >= 100} : c);
  // 세부 업무 시간(11-09): 사람 · 날짜별(checkTimeAct).
  else if ((act.type === 'tlog' || act.type === 'ttotal') && act.cid) list = list.map(c => c.id === act.cid ? checkTimeAct(c, act) : c);
  else if (act.type === 'tdel' && act.cid) list = list.map(c => c.id === act.cid ? checkPplDel(c, act.name) : c);
  // 고르기 창에서 한 번에(11-09): {name, day, map: {cid: h}}.
  else if (act.type === 'tlogs') list = list.map(c => (act.map[c.id] !== undefined ? checkTimeAct(c, {type: 'tlog', name: act.name, day: act.day, h: act.map[c.id]}) : c));
  else if (act.type === 'note') list = list.map(c => c.id === act.cid ? (String(act.note || '').trim() ? {...c, note: String(act.note).trim().slice(0, 300)} : (({note, ...rest}) => rest)(c)) : c);
  // 여러 세부 업무 %를 한 번에(11-05, 업무보고 고르기 창에서 넣을 때 업무마다 한 번만 저장).
  else if (act.type === 'pcts') list = list.map(c => act.map[c.id] !== undefined ? {...c, pct: act.map[c.id], done: act.map[c.id] >= 100} : c);
  else if (act.type === 'add') list = [...list, ...act.texts.map(t => ({id: newCheckId(), text: t, done: false, by: me.name, at: nowIso()}))];
  else if (act.type === 'addOne') { const p = Math.max(0, Math.min(100, Math.round(Number(act.pct) || 0))); list = [...list, {id: act.id || newCheckId(), text: act.text, pct: p, done: p >= 100, by: me.name, at: nowIso()}]; }
  else if (act.type === 'remove') list = list.filter(c => c.id !== act.cid);
  else if (act.type === 'edit') list = list.map(c => c.id === act.cid ? {...c, text: act.text, ed: nowIso()} : c);
  // 고치기(11-05, 업무보고 세부 업무 목록): 이름 · %를 한 번에, 고친 시각(ed) → '조정됨'.
  else if (act.type === 'update') list = list.map(c => c.id === act.cid ? {...c, ...(act.text ? {text: act.text} : {}), ...(act.pct !== undefined ? {pct: act.pct, done: act.pct >= 100} : {}), ed: nowIso()} : c);
  else if (act.type === 'by') list = list.map(c => c.id === act.cid ? (act.by ? {...c, by: act.by} : (({by, ...rest}) => rest)(c)) : c);
  else if (act.type === 'reorder') { const byId = new Map(list.map(c => [c.id, c])); list = [...act.ids.map(i => byId.get(i)).filter(Boolean), ...list.filter(c => !act.ids.includes(c.id))]; }
  list = normChecklist(list); const st = checkStat({checklist: list});
  const fields = {checklist: list, ...(act.body !== undefined ? {body: act.body} : {})};
  if (list.length) fields.progress = st.pct;
  // 끝낸 때(11-23, 세부 업무 차수 = 끝낸 시점 기준): 이번에 완료가 된 세부 업무에만 지금 시각을 남긴다(ckDoneNext).
  const dn = ckDoneNext((snap.data() || {}).ck_done, before, list);
  if (dn) fields.ck_done = dn;
  const one = act.cid ? list.find(c => c.id === act.cid) : null;
  await patch(x, fields, act.type === 'tdel' && one ? `세부 업무 사람 빼기 · ${one.text} · ${act.name}` : act.type === 'tlogs' ? `세부 업무 시간 · ${act.name} ${Object.keys(act.map).length}개` : one && (act.type === 'tlog' || act.type === 'ttotal') ? `세부 업무 시간 · ${one.text} · ${act.name} ${fmtH(act.type === 'ttotal' ? act.total : act.h)}${act.type === 'tlog' && act.day ? ` (${shortDate(act.day)})` : ''}` : one && act.type === 'note' ? `세부 업무 특이사항 · ${one.text}` : list.length ? `세부 업무 ${st.done}/${st.total}` : '세부 업무 정리');
 }
 // 끌어서 바꾼 순서: 걸러 본 목록이면 그 업무들의 자리만 새 순서로 바꾸고, 전체를 1..n으로 저장(바뀐 것만).
 async function reorder(visibleIds) {
  const full = items.filter(x => x.status !== 'done').sort(teamOrder), set = new Set(visibleIds), queue = [...visibleIds];
  const next = full.map(x => set.has(x.id) ? queue.shift() : x.id);
  const byId = new Map(full.map(x => [x.id, x]));
  setBusy(true);
  try { await Promise.all(next.map((id, k) => byId.get(id) && byId.get(id).prio_no !== k + 1 ? db.doc('items/' + id).update({prio_no: k + 1}) : null)); }
  catch (e) { console.error('team reorder', e); toast.error(friendlyError(e)); }
  finally { setBusy(false); }
 }
 async function remove(x) {
  if (!confirm(`'${x.title}' 업무를 지울까요? 댓글도 함께 지워져요.`)) return;
  await run(async () => { for (const c of allComments.filter(c => c.item_id === x.id)) await db.doc('comments/' + c.id).delete(); await db.doc('items/' + x.id).delete(); }, '업무를 지웠어요.');
  clearLinks(x); setSel(null);
 }
 async function comment(x, body) { const t = String(body || '').trim(); if (!t) return; await run(() => db.doc('comments/' + uuid()).set({item_id: x.id, author_id: me.id, author_name: me.name, body: t.slice(0, 3000), links: [], created_at: nowIso()})); }
 // 댓글 확인·좋아요: 누른 사람 이름을 남긴다(다시 누르면 취소).
 async function markComment(c, kind) { const cur = (c.marks && c.marks[kind]) || [], next = cur.includes(me.name) ? cur.filter(n => n !== me.name) : [...cur, me.name]; try { await db.doc('comments/' + c.id).update({marks: {...(c.marks || {}), [kind]: next}}); } catch (e) { toast.error(friendlyError(e)); } }
 async function setAvatar(file, who = me.name) { const seat = SEATS.find(x => x.name === who) || me; try { const url = file ? await shrinkImage(file) : ''; await run(async () => { const doc = {seat: seat.key, name: seat.name, url, updated_at: nowIso(), set_by: me.name}; await db.doc('avatars/C~' + seat.key).set({...doc, board: 'C'}); if (seat.key === 'lhs') { try { await db.doc('avatars/all~lhs').set({...doc, board: 'all'}); } catch (e) { console.error('avatar all', e); } } }, `${seat.name === me.name ? '' : seat.name + ' '}프로필 사진을 ${file ? '바꿨어요' : '지웠어요'}.`); } catch (e) { if (e && e.message && !e.code) toast.error(e.message); } }
 // 오늘 미팅 추가: 이현성 혼자 일정(board 'all', A 보드 일정과 같은 형식)으로 저장한다. 이현성 화면의 일정 요약(watchLeeMeetings)이 C 문서에 옮겨 적는다.
 async function addMeeting(m) {
  if (!isAdmin) return; const id = uuid(), now = nowIso();
  const start = TIME_RE.test(m.start || '') ? m.start : '', end = start ? (TIME_RE.test(m.end || '') && m.end > start ? m.end : `${String(Math.min(23, Number(start.slice(0, 2)) + 1)).padStart(2, '0')}:${start.slice(3)}`) : '';
  const doc = {kind: 'event', title: String(m.title || '').trim().slice(0, 150), body: '', category: 'work', priority: 'share', ack: false, status: 'todo', day: today(), due: '', assignee: ADMIN_NAME, start, end, links: [], topic_id: '', topic_label: '', topic_map: {}, pinned: false, pinned_by: '', pinned_at: '', reply_by: '', progress: 0, ref_id: '', prio_no: 0, req: '', req_reply: '', req_at: '', checklist: [], share_all: false, plan_day: '', collab: '', collab_note: '', collab_by: '', collab_at: '', collab_reply: '', collab_reply_at: '', board: 'all', home: 'A', author_id: me.id, author_name: me.name, created_at: now, updated_at: now, updated_by: me.id, updated_by_name: me.name, last_change: '디자인팀 보드에서 미팅 추가', done_at: '', demo: 0, from_c: true};
  if (!doc.title) return;
  await run(() => db.doc('items/' + id).set(doc), '미팅을 넣었어요. A·B 보드 일정에도 보여요.');
 }
 // 오늘 미팅 수정: 원래 일정 문서(A·B 일정)의 제목·시간을 고친다. 이현성 화면의 요약이 C 문서를 다시 적는다.
 async function editMeeting(m) {
  if (!isAdmin || !m.id) return;
  const start = TIME_RE.test(m.start || '') ? m.start : '', end = start ? (TIME_RE.test(m.end || '') && m.end > start ? m.end : `${String(Math.min(23, Number(start.slice(0, 2)) + 1)).padStart(2, '0')}:${start.slice(3)}`) : '';
  const title = String(m.title || '').trim().slice(0, 150); if (!title) return;
  await run(() => db.doc('items/' + m.id).update({title, start, end, updated_at: nowIso(), updated_by: me.id, updated_by_name: me.name, last_change: '디자인팀 보드에서 미팅 수정'}), '미팅을 고쳤어요.');
 }
 // 미팅 기록 저장 · 지우기(12-14). 새 기록은 쓴 사람(by)을 남기고, 고치기 · 지우기는 쓴 사람과 이현성만(화면에서 단추를 가린다).
 async function saveNote(d) {
  const now = nowIso(), f = {day: d.day, title: d.title, body: d.body, updated_at: now, updated_by: me.id, updated_by_name: me.name};
  if (d.id) { await run(() => db.doc('mnotes/' + d.id).update(f), '미팅 기록을 고쳤어요.'); return d.id; }
  const id = 'C-mn-' + uuid();
  await run(() => db.doc('mnotes/' + id).set({board: 'C', ...f, by: me.id, by_name: me.name, created_at: now}), '미팅 기록을 저장했어요.');
  return id;
 }
 async function deleteNote(n) { if (!n || !n.id || !(isAdmin || n.by === me.id) || !confirm(`${mnDay(n.day)}${n.title ? ` ‘${n.title}’` : ''} 미팅 기록을 지울까요?`)) return false; await run(() => db.doc('mnotes/' + n.id).delete(), '미팅 기록을 지웠어요.'); return true; }
 const notesKit = {list: mnotes, err: mnErr, onSave: saveNote, onDelete: deleteNote};
 async function removeMeeting(m) { if (!isAdmin || !m.id || !confirm(`‘${m.title}’ 미팅을 지울까요? A·B 보드 일정에서도 지워져요.`)) return; await run(() => db.doc('items/' + m.id).delete(), '미팅을 지웠어요.'); }
 async function editComment(c, body) { const t = String(body || '').trim(); if (!t) return; await run(() => db.doc('comments/' + c.id).update({body: t.slice(0, 3000), edited_at: nowIso()})); }
 async function deleteComment(c) { if (!confirm('댓글을 지울까요?')) return; await run(() => db.doc('comments/' + c.id).delete()); }
 async function addLink(x, link) { const cur = teamLinks(x.links); if (cur.length >= 20) throw new Error('링크는 20개까지 넣을 수 있어요.'); await patch(x, {links: [...cur, {id: newCheckId(), label: link.label, url: link.url, shared_by: me.name, shared_at: nowIso()}]}, '링크 추가'); }
 async function removeLink(x, i) { const cur = teamLinks(x.links); await patch(x, {links: cur.filter((_, k) => k !== i)}, '링크 빼기'); }
 // 이현성이 자세히 보기를 열면 A 원본 내용·세부 업무·링크를 다시 읽어 C에 옮겨 둔다(디자이너는 A를 못 읽으므로).
 async function refreshSource(x) {
  if (!isAdmin || !x.src_board || !x.src_id) return;
  try {
   const snap = await db.doc('items/' + x.src_id).get(); if (!snap.exists) return;
   const v = snap.data() || {}, next = {src_title: String(v.title || x.src_title), src_body: String(v.body || ''), src_checks: normChecklist(v.checklist), src_links: teamLinks(v.links)};
   const same = next.src_title === x.src_title && next.src_body === x.src_body && JSON.stringify(next.src_checks) === JSON.stringify(x.src_checks) && JSON.stringify(next.src_links.map(l => l.url)) === JSON.stringify(x.src_links.map(l => l.url));
   if (!same) await db.doc('items/' + x.id).update({...next, src_synced_at: nowIso()});
  } catch (e) { console.error('refresh source', e); }
 }
 // 연결 끊기: 원본(A) 또는 보낸 곳(A·B)의 디자인팀 표시를 지우고 C에서도 연결을 뺀다. 업무 자체는 양쪽에 그대로.
 async function unlink(x, target) {
  if (!confirm('이 연결을 끊을까요? 상대 보드 업무에서 디자인팀 진행 표시가 사라져요.')) return;
  await run(async () => {
   if (target === 'src') { if (x.src_id) { try { await db.doc('items/' + x.src_id).update({c_link: null, c_sync: null}); } catch (e) { console.error('unlink', e); } } await db.doc('items/' + x.id).update({src_board: '', src_id: '', src_title: '', src_body: '', src_checks: [], src_links: [], last_change: `${x.src_board || 'A'} 원본 연결 끊음`, ...stamp()}); }
   else { try { await db.doc('items/' + target).update({c_link: null, c_sync: null}); } catch (e) { console.error('unlink', e); } await db.doc('items/' + x.id).update({out_links: x.out_links.filter(o => o.id !== target), ...stamp()}); }
  }, '연결을 끊었어요.');
 }
 async function createAsk(a) {
  const now = nowIso();
  await run(() => db.doc('items/' + uuid()).set({kind: 'daily', team_type: 'ask', ack: false, title: a.title, body: a.body || '', ask_type: a.ask_type, from: me.name, from_id: me.id, to: a.to, task_id: a.task_id || '', task_title: a.task_title || '', reply_by: a.reply_by || '', state: 'open', done_by: '', done_at: '', answer: '', priority: 'share', status: 'todo', day: today(), assignee: '', links: [], board: 'C', home: 'C', author_id: me.id, author_name: me.name, created_at: now, updated_at: now}), `${a.to === '모두' ? '모두' : a.to}에게 ${ASK_TYPES[a.ask_type]}을 남겼어요.`);
 }
 async function updateAsk(a, fields, ok) { await run(() => db.doc('items/' + a.id).update({...fields, updated_at: nowIso()}), ok); }
 async function deleteAsk(a) { if (!confirm('이 요청을 지울까요?')) return; await run(async () => { for (const c of comments.filter(c => c.item_id === a.id)) await db.doc('comments/' + c.id).delete(); await db.doc('items/' + a.id).delete(); }, '요청을 지웠어요.'); }
 // 오늘의 업무보고: 사람·날짜마다 문서 하나(C-rep-자리-날짜).
 async function saveReport(day, fields, known) {
  const ref = db.doc('items/C-rep-' + me.id + '-' + day), snap = known || await ref.get(), now = nowIso();
  if (snap.exists) await ref.update({...fields, updated_at: now});
  else await ref.set({kind: 'daily', team_type: 'report', ack: false, seat: me.id, name: me.name, day, title: `${me.name} 업무보고 ${day}`, lines: [], note: '', next: '', links: [], priority: 'share', status: 'todo', assignee: '', board: 'C', home: 'C', author_id: me.id, author_name: me.name, created_at: now, updated_at: now, ...fields});
 }
 // 업무보고 고치기: 저장소의 최신 보고 위에서 바꾼다(연달아 넣어도 앞 줄이 빠지지 않게).
 async function reportAct(day, fn, ok) { await run(async () => { const snap = await db.doc('items/C-rep-' + me.id + '-' + day).get(); const cur = snap.exists ? normReport({id: snap.id, ...snap.data()}) : {lines: [], links: [], note: '', next: ''}; await saveReport(day, fn(cur), snap); }, ok); }
 async function importRows(rows, assignee) {
  await run(async () => { for (const r of rows) await create({title: r.title, body: r.body, due: r.due, priority: r.priority, status: r.status, progress: r.progress, start_on: r.start_on, done_at: r.done_at, assignee, topic_label: r.topic, src_board: 'A', src_id: r.id, src_title: r.title, src_body: r.body, src_checks: r.checklist, src_links: r.links, links: r.links, checklist: r.checklist}); }, `${rows.length}건을 오더로 불러왔어요.`);
  setImportOpen(false); setTab('status'); if (stab !== 'all') pickStab('todo');
 }

 const open = items.filter(x => x.status !== 'done'), done = items.filter(x => x.status === 'done');
 const asksForMe = asks.filter(a => a.state === 'open' && a.from_id !== me.id && (a.to === me.name || a.to === '모두'));
 const issues = open.filter(x => x.issue).sort((a, b) => b.issue_at.localeCompare(a.issue_at));
 const t = today(), t1 = offsetDate(t, 1);
 const kpi = {doing: open.filter(x => x.status === 'doing').length, soon: open.filter(x => x.due && x.due >= t && x.due <= t1).length, late: open.filter(teamLate).length, issue: issues.length, none: open.filter(x => !x.assignee).length};
 const cmap = useMemo(() => { const m = {}; for (const c of comments) m[c.item_id] = (m[c.item_id] || 0) + 1; return m; }, [comments]);
 const linkPool = useMemo(() => teamLinkPool({items, reports: shownReports, asks, comments}), [items, shownReports, asks, comments]);
 const current = sel ? items.find(x => x.id === sel) : null;
 // 예전 '요청 세부 업무'(spec) 정리(10-21, 이현성 화면에서 한 번): 세부 업무에 다 있으면 지우고, 세부 업무가 비어 있고 진행률 0인 남은 업무면 세부 업무로 옮긴다.
 // 그 밖(세부 업무에 없는 항목이 섞임 · 진행률이 있음 · 완료)은 업무 자세히 보기의 '처음 요청 항목'에서 고르게 둔다.
 const specFixed = useRef(new Set());
 useEffect(() => {
  if (!isAdmin || !db || loading) return;
  for (const x of items) {
   if (!x.spec.length || specFixed.current.has(x.id)) continue;
   const left = specLeftOf(x), now = nowIso();
   let fields = null;
   if (!left.length) fields = {spec: []};
   else if (!x.checklist.length && !(x.progress > 0) && x.status !== 'done') fields = {spec: [], checklist: left.map(s => ({id: newCheckId(), text: s.text.slice(0, 200), done: false, pct: 0, at: now})), progress: 0, updated_at: now, updated_by: me.id, updated_by_name: me.name, last_change: `처음 요청 항목 ${left.length}개를 세부 업무로`, history: [...x.history, {at: now, by: me.name, text: `처음 요청 항목 ${left.length}개를 세부 업무로 옮김`, kind: 'check'}].slice(-200)};
   if (!fields) continue;
   specFixed.current.add(x.id);
   db.doc('items/' + x.id).update(fields).catch(e => { console.error('spec merge', e); specFixed.current.delete(x.id); });
  }
 }, [items, loading, isAdmin, db]);
 // 팀원이 추가한 업무를 이현성이 열면 '새로' 표시를 지운다(lhs_seen, 기록 · 수정 시각은 그대로).
 useEffect(() => { if (!isAdmin || !db || !current || !teamByMember(current) || current.lhs_seen) return; db.doc('items/' + current.id).update({lhs_seen: nowIso()}).catch(e => console.error('seen', e)); }, [current ? current.id : '', !!db]);
 useEffect(() => { if (!isAdmin || !db || !current || !teamDueNew(current)) return; db.doc('items/' + current.id).update({due_seen: nowIso()}).catch(e => console.error('due seen', e)); }, [current ? current.id : '', current ? current.due_chg_at : '', !!db]);
 useEffect(() => { if (!isAdmin || !db || !current || !teamRoundNew(current)) return; db.doc('items/' + current.id).update({round_seen: nowIso()}).catch(e => console.error('round seen', e)); }, [current ? current.id : '', current ? current.round_at : '', !!db]);
 async function markSeen(list) { await run(async () => { const at = nowIso(); for (const x of list) await db.doc('items/' + x.id).update({lhs_seen: at}); }, '새로 추가된 업무를 모두 확인했어요.'); }
 const myBoards = window.PS_BOARDS || [], boardNames = window.PS_BOARD_NAMES || {};
 // 링크모음 등에서 업무보고 그날로 가기: repDay가 있으면 업무보고가 그날로 열린다(다른 탭으로 가면 비움).
 // 링크모음에서 열 때 그 링크가 있는 곳을 표시: focus(업무 상세 {id, url}) · repFocus(업무보고 {day, name, seat, url}) · askFocus(확인 요청 {ask, url}). 다른 길로 열거나 탭을 바꾸면 비운다.
 const [repDay, setRepDay] = useState(''), [focus, setFocus] = useState(null), [repFocus, setRepFocus] = useState(null), [askFocus, setAskFocus] = useState(null);
 const go = (v, w) => { setTab(v); if (w !== undefined) setWho(w); if (v !== 'report') setRepDay(''); setRepFocus(null); setAskFocus(null); window.scrollTo(0, 0); };
 const openReport = (d, f) => { setRepDay(d || ''); setRepFocus(f ? {...f, day: d || ''} : null); setTab('report'); window.scrollTo(0, 0); };
 const openAsk = (id, f) => { setAskFocus({...(f || {}), ask: id}); setTab('issues'); window.scrollTo(0, 0); };
 const openLinked = (id, f) => { setHandoff(null); setFocus(f ? {...f, id} : null); setSel(id); };
 const common = {cmap, onOpen: id => { setHandoff(null); setFocus(null); setSel(id); }, busy, me};

 return html`<div class="app-shell team-shell">
  <header class="app-header"><div class="header-inner"><a href="#top" class="brand" onClick=${e => { e.preventDefault(); go('status'); }}><span>pocket<span> sync</span></span></a><span class="workspace-name">${cOnly() ? '디자인팀 보드' : `C 보드 : ${String(boardNames.C || '디자인팀').replace(/ 보드$/, '')}`}</span>
   ${myBoards.length > 1 && html`<div class="board-switch" role="group" aria-label="보드 전환">${myBoards.map(b => html`<button type="button" key=${b} class=${cx('board-tab', b === 'C' && 'on')} aria-pressed=${b === 'C'} onClick=${() => { if (b !== 'C' && window.PS_SWITCH_BOARD) window.PS_SWITCH_BOARD(b); }}>${boardLabel(b, boardNames)}</button>`)}</div>`}
   <div class="header-actions"><div class="tb-account"><button type="button" class="header-profile" aria-haspopup="menu" aria-expanded=${menu} onClick=${() => setMenu(v => !v)}><${Av} name=${me.name} /><strong>${me.name || '로그인'}</strong>${I('ChevronDown', 13)}</button>${menu && html`<div class="tb-menu" role="menu"><p>${window.PS_EMAIL || ''}</p><label class="tb-menu-item" role="menuitem">${I('UserRound', 14)}프로필 사진 바꾸기<input type="file" accept="image/*" hidden onChange=${e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) { setMenu(false); setAvatar(f); } }} /></label>${avatars[me.name] && html`<button type="button" role="menuitem" onClick=${() => { setMenu(false); setAvatar(null); }}>${I('X', 14)}사진 지우기</button>`}<button type="button" role="menuitem" onClick=${() => window.PS_SIGNOUT && window.PS_SIGNOUT()}>${I('LogOut', 14)}로그아웃</button></div>`}</div></div></div></header>
  <main class="board-main team-main" id="top">
   <div class="board-tabs"><${TabsList} class="top-tabs" label="디자인팀 보드 보기" value=${tab} onChange=${v => go(v)} tabs=${Object.entries(TEAM_TABS).map(([k, l]) => ({value: k, content: html`<${Fragment}>${k === 'done' && isAdmin ? '완료 KPI' : l}${k === 'orders' ? html`<span class="tab-count">${open.length}</span>` : k === 'issues' ? html`<span class=${cx('tab-count', (asksForMe.length + issues.length) && 'notification')} title="나에게 온 확인 요청 + 열린 특이사항">${asksForMe.length + issues.length}</span>` : k === 'report' ? html`<span class="tab-count">${shownReports.filter(r => r.day === today() && r.lines.length).length}</span>` : k === 'done' ? html`<span class="tab-count" title="이번 달 완료한 업무">${done.filter(x => doneMonth(x) === thisMonth()).length}</span>` : k === 'links' ? html`<span class="tab-count" title="모인 링크 수">${linkPool.length}</span>` : ''}<//>`}))} /></div>
   ${loading ? html`<div class="loading">${I('Loader2', 22, {class: 'spin'})}보드를 불러오고 있어요.</div>` : html`<div class="team-body">
    ${tab === 'status' && html`<${TeamStatus} meet=${meet} onMeetAdd=${addMeeting} onMeetRemove=${removeMeeting} onMeetEdit=${editMeeting} stab=${stab} onStab=${pickStab} items=${open} doneItems=${done} kpi=${kpi} issues=${issues} onGo=${go} isAdmin=${isAdmin} onPatch=${patch} onImport=${() => setImportOpen(true)} onCreate=${d => run(() => create(d), '업무를 추가했어요.')} onReorder=${reorder} who=${who} onWho=${setWho} onChecklist=${checklistAct} onAvatar=${setAvatar} onSeen=${isAdmin ? markSeen : null} abTidy=${isAdmin && abRows && db ? html`<${AbTidy} rows=${abRows} db=${db} me=${me} />` : null} notes=${notesKit} ...${common} />`}
    ${tab === 'orders' && html`<${TeamOrders} items=${open} who=${who} onWho=${setWho} isAdmin=${isAdmin} onCreate=${d => run(() => create(d), '오더를 등록했어요.')} onImport=${() => setImportOpen(true)} onPatch=${patch} onChecklist=${checklistAct} ...${common} />`}
    ${tab === 'due' && html`<${TeamDue} items=${open} done=${done} ...${common} />`}
    ${tab === 'issues' && html`<${Fragment}><${TeamAsks} focus=${askFocus} asks=${asks} tasks=${open} comments=${comments} me=${me} busy=${busy} onCreate=${createAsk} onUpdate=${updateAsk} onDelete=${deleteAsk} onComment=${comment} onMark=${markComment} onEditComment=${editComment} onDeleteComment=${deleteComment} onOpenTask=${setSel} /><${TeamIssues} items=${issues} comments=${comments} all=${items} onPatch=${patch} ...${common} /><//>`}
    ${tab === 'report' && html`<${TeamReport} key=${'rep-' + (repDay || 'today')} initialDay=${repDay} focus=${repFocus} reports=${shownReports} tasks=${items} comments=${comments} me=${me} busy=${busy} onAct=${reportAct} onCheck=${checklistAct} onProgress=${(x, v) => patch(x, {progress: v}, `진행률 ${v}%`)} onComment=${comment} onMark=${markComment} onEditComment=${editComment} onDeleteComment=${deleteComment} onOpenTask=${setSel} onAvatar=${setAvatar} onCreate=${d => run(() => create(d), '업무를 추가했어요.')} />`}
    ${tab === 'done' && html`<${TeamDone} items=${done} all=${items} onPatch=${patch} isAdmin=${isAdmin} onWork=${isAdmin ? editWork : null} cost=${costKit} ...${common} />`}
    ${tab === 'links' && html`<${TeamLinks} pool=${linkPool} onOpen=${openLinked} onReport=${openReport} onAsk=${openAsk} />`}
   </div>`}
  </main>
  ${current && html`<${TeamDetail} key=${current.id} focus=${focus && focus.id === current.id ? focus : null} handoffFrom=${handoff && handoff.id === current.id ? handoff.from : null} item=${current} comments=${comments.filter(c => c.item_id === current.id).sort((a, b) => a.created_at.localeCompare(b.created_at))} me=${me} isAdmin=${isAdmin} busy=${busy} onClose=${() => { setSel(null); setFocus(null); }} onPatch=${patch} onChecklist=${checklistAct} onComment=${comment} onEditComment=${editComment} onDeleteComment=${deleteComment} onMark=${markComment} onRemove=${remove} onAddLink=${addLink} onRemoveLink=${removeLink} onRefreshSource=${refreshSource} onSendTo=${sendTo} onUnlink=${unlink} onWork=${isAdmin ? editWork : null} cost=${costKit} />`}
  ${dueAsk && html`<${TeamDueWhy} key=${dueAsk.x.id + dueAsk.to} x=${dueAsk.x} from=${dueAsk.from} to=${dueAsk.to} onCancel=${() => { dueAsk.res(null); setDueAsk(null); }} onSave=${v => { dueAsk.res(v); setDueAsk(null); }} />`}
  ${finalAsk && html`<${TeamFinalDone} key=${finalAsk.x.id + finalAsk.mode} x=${finalAsk.x} mode=${finalAsk.mode} cost=${costKit} onCancel=${() => { finalAsk.res(null); setFinalAsk(null); }} onSave=${f => { finalAsk.res(f); setFinalAsk(null); }} />`}
  ${importOpen && html`<${TeamImport} existing=${new Set(items.map(x => x.src_id).filter(Boolean))} busy=${busy} onClose=${() => setImportOpen(false)} onImport=${importRows} onCreate=${d => run(() => create(d), `'${d.title}' 업무를 만들었어요.`)} />`}
  <${Toaster} />
 </div>`;
}

// 한 줄 업무(현황·마감·특이사항 공용).
// D-day 칩을 누르면 바로 마감일을 바꾼다.
// 오더 목록의 담당: 눌러서 여러 명 고르기.
function TeamWhoPick({x, busy, onPatch, onHandoff}) {
 const [open, setOpen] = useState(false), ref = useRef(null), btn = useRef(null), pop = useRef(null);
 usePopFit(open, pop, btn, 'right');
 useEffect(() => { if (!open) return; const off = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; const esc = e => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc); return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); }; }, [open]);
 const set = async v => { const n = teamToggle(x.assignee, v); if (n === x.assignee) return; await onPatch(x, {assignee: n}, n ? `담당 ${teamWho(n)}` : '담당 비움'); if (x.assignee && onHandoff) onHandoff(x, x.assignee, n); };
 return html`<span class="tb-whopick" ref=${ref}><button type="button" ref=${btn} class=${cx('tb-who', !x.assignee && 'none')} disabled=${busy} title=${teamWho(x.assignee)} onClick=${() => setOpen(v => !v)}>${teamWho(x.assignee)}${I('ChevronDown', 12)}</button>${open && html`<div class="tb-duepop tb-whopop" ref=${pop} role="dialog" aria-label="담당 고르기">${[...teamNames().map(n => [n, n]), ['모두', '셋 다'], ['', '미배정']].map(([v, l]) => html`<button type="button" key=${l} class=${cx('chip', teamOn(x.assignee, v) && 'on')} disabled=${busy} onClick=${() => set(v)}>${l}${v && v !== '모두' ? html`<span class="tb-check">${teamOn(x.assignee, v) ? I('Check', 12) : ''}</span>` : ''}</button>`)}<small>여러 명 선택 가능</small></div>`}</span>`;
}
// 상태 배지: 눌러서 바로 바꾼다(예정 · 진행 중 · 보류 · 완료).
function TeamStatusPick({x, busy, onPatch}) {
 const [open, setOpen] = useState(false), ref = useRef(null), btn = useRef(null), pop = useRef(null);
 usePopFit(open, pop, btn, 'left', 4);
 useEffect(() => { if (!open) return; const off = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; const close = () => setOpen(false); document.addEventListener('pointerdown', off); window.addEventListener('scroll', close, true); return () => { document.removeEventListener('pointerdown', off); window.removeEventListener('scroll', close, true); }; }, [open]);
 const L = {todo: '예정', doing: '진행 중', hold: '보류', done: '완료'};
 return html`<span class="tb-stpick" ref=${ref}><button type="button" ref=${btn} class=${'tb-stbadge st-' + x.status} disabled=${busy} title="상태 바꾸기" onClick=${() => setOpen(v => !v)}><i></i>${L[x.status]}${I('ChevronDown', 11)}</button>${open && html`<div class="tb-duepop tb-stpop" ref=${pop}>${Object.entries(L).map(([k, l]) => html`<button type="button" key=${k} class=${cx('chip', 'st-' + k, x.status === k && 'on')} onClick=${() => { setOpen(false); if (x.status !== k) onPatch(x, {status: k}, `상태 ${statuses[k]}`); }}><span><i></i>${l}</span></button>`)}</div>`}</span>`;
}
function TeamDuePick({x, busy, onPatch}) {
 const [open, setOpen] = useState(false), ref = useRef(null), btn = useRef(null), pop = useRef(null), d = dDay(x.due);
 usePopFit(open, pop, btn);
 useEffect(() => { if (!open) return; const off = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }; const esc = e => { if (e.key === 'Escape') setOpen(false); }; document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc); return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); }; }, [open]);
 const set = v => { setOpen(false); if (v !== x.due) onPatch(x, {due: v}, v ? `마감 ${shortDate(v)}` : '마감 지움'); }, mv = dueMoves(x);
 if (x.status === 'done') { const dd = inSeoul(doneAt(x)); return html`<span class="tb-duepick"><span class="dday none" title=${x.due ? `마감 ${shortDate(x.due)}${dd && dd > x.due ? ' · 마감 지나 완료' : ''}` : '마감 없음'}>완료</span></span>`; }
 return html`<span class="tb-duepick" ref=${ref}><button type="button" ref=${btn} class=${cx('dday', x.status === 'hold' ? 'hold' : d.cls)} title=${x.due ? `마감 ${shortDate(x.due)} · 눌러서 바꾸기` : '마감일 정하기'} disabled=${busy} onClick=${() => setOpen(v => !v)}>${d.label}${mv.length ? html`<i class="dday-mv" title=${`마감 ${mv.length}번 조정 · 처음 ${shortDate(dueFirst(x))}`}>${I('History', 10)}<b>${mv.length}</b></i>` : ''}</button>${open && html`<div class="tb-duepop" ref=${pop} role="dialog" aria-label="마감일 바꾸기">${[['', '없음'], [today(), '오늘'], [offsetDate(today(), 1), '내일'], [offsetDate(today(), 2), '모레'], [offsetDate(today(), 7), '일주일 뒤']].map(([v, l]) => html`<button type="button" key=${l} class=${cx('chip', x.due === v && 'on')} onClick=${() => set(v)}>${l}${v ? html`<small>${shortDate(v)}</small>` : ''}</button>`)}<input type="date" aria-label="날짜 직접 선택" value=${x.due} onChange=${e => set(e.target.value)} />${mv.length ? html`<div class="tb-duehist"><b>${I('History', 12)}처음 마감 ${shortDate(dueFirst(x))} · ${mv.length}번 조정</b><ol>${mv.slice(-4).map(h => html`<li key=${h.at} title=${`${h.by} · ${teamDay(inSeoul(h.at))}${h.note ? ` · ${h.note}` : ''}`}><span>${shortDate(h.from)} → ${shortDate(h.to)}</span>${dueWhy(h) ? html`<em class=${h.side}>${dueWhy(h)}</em>` : ''}</li>`)}</ol></div>` : ''}</div>`}</span>`;
}
// 업무 차수(11-17, 사용자 '업무 지연 간 업무 범위가 1차 · 2차 · 3차로 늘어나는 경우 표기 · 처리' → 선택: 한 업무 안에서 차수 올리기 · 늦음은 마지막 차수 마감 기준 · 모두 바로 + 이현성 표시):
// rounds [{n, day, at, by, side, note, due_from, due_to, prev_done, prev_end, prev_days}] — 2차부터 쌓는다(1차 = 처음 범위, 따로 기록 없음). 지금 차수 = rounds.length + 1.
// 올리면: 새 마감을 바꿨으면 마감 이력에도 같은 사정 · 메모로 남김. 완료된 업무면 진행 중으로 되돌리고 그때 완료일 · 종료일 · 작업일은 차수 기록(prev_*)으로 옮겨
// 다시 완료할 때 전체 기간 · 시간 기준으로 새로 적게 한다. 늦음(제때)은 지금 마감(= 마지막 차수 마감) 기준 그대로, 처음 마감(due0)은 참고로 보여 준다.
// 차수별 시간 = 그 차수 시작일부터 다음 차수 시작 전날까지 적힌 시간(날짜 없는 시간은 빼고, 보이는 사람 시간만). 세부 업무에는 끝낸 때의 차수를 붙인다(part2 RoundMark · ck_done, 11-23 끝낸 시점 기준으로 바꿈).
const roundNow = x => ((x && x.rounds) || []).length + 1;
function normRounds(v) {
 return (Array.isArray(v) ? v : []).filter(r => r && DATE_RE.test(r.day || '')).slice(-30).map((r, i) => ({n: i + 2, day: r.day, at: String(r.at || ''), by: String(r.by || ''), side: DUE_SIDES[r.side] ? r.side : '', note: String(r.note || '').slice(0, 120),
  due_from: DATE_RE.test(r.due_from || '') ? r.due_from : '', due_to: DATE_RE.test(r.due_to || '') ? r.due_to : '', prev_done: String(r.prev_done || ''), prev_end: DATE_RE.test(r.prev_end || '') ? r.prev_end : '', prev_days: Number(r.prev_days) || 0}));
}
function roundSpans(x) {
 const rs = x.rounds || [], logs = taskLogs(x), out = [];
 const hrs = (from, until) => { let s = 0; logs.forEach(l => Object.entries(l).forEach(([k, h]) => { const p = tlParse(k); if (!p.day || !tlCanSee(p.name)) return; if ((!from || p.day >= from) && (!until || p.day < until)) s += Number(h) || 0; })); return Math.round(s * 2) / 2; };
 for (let i = 0; i <= rs.length; i++) {
  const r = i ? rs[i - 1] : null, nx = rs[i] || null;
  const from = r ? r.day : teamWorkStart(x) || '';
  const end = nx ? (nx.prev_end || (nx.prev_done ? inSeoul(nx.prev_done) : offsetDate(nx.day, -1))) : x.status === 'done' ? (x.work_end || inSeoul(doneAt(x))) : '';
  out.push({n: i + 1, from, end, due: nx ? nx.due_from : x.due || '', side: r ? r.side : '', note: r ? r.note : '', by: r ? r.by : '', last: !nx, done: nx ? !!nx.prev_done : x.status === 'done', hours: hrs(r ? r.day : '', nx ? nx.day : '')});
 }
 return out;
}
const roundWhy = s => (s.n === 1 ? '처음 범위' : [DUE_SIDES[s.side], s.note].filter(Boolean).join(' · ') || '범위 추가');
const roundTip = x => roundSpans(x).map(s => `${s.n}차 ${s.from ? shortDate(s.from) : ''}~${s.end ? shortDate(s.end) : ''} ${roundWhy(s)}`).join(' / ');
const TeamRoundTag = ({x}) => { const n = roundNow(x); return n > 1 ? html`<span class="tb-round-tag" title=${`지금 ${n}차 · ${roundTip(x)}`}>${n}차</span>` : ''; };
const teamRoundNew = x => { const r = (x.rounds || []).slice(-1)[0]; return !!r && !!x.round_by && x.round_by !== ADMIN_NAME && (!x.round_seen || x.round_seen < (x.round_at || r.at)); };
const TeamRoundNewTag = ({x}) => { const r = (x.rounds || []).slice(-1)[0] || {}; return html`<span class="tb-duechg tb-roundchg" title=${`${x.round_by}님이 ${r.n || roundNow(x)}차로 올림${r.note ? ` · ${r.note}` : ''} · 열어 보면 사라져요`}>${I('Layers3', 11)}차수 추가</span>`; };
function TeamRoundPanel({x, busy = false, onPatch, editable = true}) {
 const sp = roundSpans(x), n = roundNow(x), done = x.status === 'done';
 const [open, setOpen] = useState(false), [note, setNote] = useState(''), [side, setSide] = useState('scope'), [due, setDue] = useState(x.due || '');
 const show = () => { setDue(x.due || ''); setNote(''); setSide('scope'); setOpen(true); };
 const start = async () => {
  if (busy || !side) return;
  const nt = note.trim().slice(0, 120), nd = DATE_RE.test(due) ? due : '';
  const r = {n: n + 1, day: today(), at: nowIso(), by: tlViewer() || '', side, note: nt, due_from: x.due || '', due_to: nd || x.due || '', prev_done: done ? x.done_at || '' : '', prev_end: done ? x.work_end || inSeoul(doneAt(x)) || '' : '', prev_days: done ? Number(x.work_days) || 0 : 0};
  const f = {rounds: [...(x.rounds || []), r].slice(-30)};
  if (nd && nd !== (x.due || '')) { f.due = nd; f.__why = {side, tags: ['추가 작업 필요'], note: nt}; }
  if (done) Object.assign(f, {status: 'doing', work_end: '', work_days: 0});
  const text = `${n + 1}차 시작 · ${[DUE_SIDES[side], nt].filter(Boolean).join(' · ')}${f.due ? ` · 마감 ${x.due ? shortDate(x.due) : '없음'} → ${shortDate(nd)}` : ''}${done ? ' · 완료 → 진행 중' : ''}`;
  if ((await onPatch(x, f, text)) !== false) setOpen(false);
 };
 return html`<div class="tbr">
  <ul class="tbr-list">${sp.map(r => html`<li key=${r.n} class=${cx(r.last && 'now', r.done && 'done')}>
   <b class="n">${r.n}차</b><span class="d">${r.from ? shortDate(r.from) : '—'} ~ ${r.end ? shortDate(r.end) : r.last && !done ? '' : '—'}</span>
   <span class="why" title=${roundWhy(r)}>${roundWhy(r)}</span>
   <span class="due">${r.due ? `마감 ${shortDate(r.due)}` : ''}</span><span class="h">${r.hours ? fmtH(r.hours) : ''}</span>
   ${r.last ? html`<em class=${cx('st', done && 'done')}>${done ? '완료' : '진행 중'}</em>` : html`<em class="st past">${r.done ? '완료 뒤 추가' : '끝'}</em>`}</li>`)}</ul>
  ${sp.length > 1 && dueFirst(x) && dueFirst(x) !== x.due ? html`<p class="tbr-ref">${I('History', 11)}처음 마감 ${shortDate(dueFirst(x))} · 늦음(제때)은 지금 마감 ${x.due ? shortDate(x.due) : '없음'} 기준</p>` : ''}
  ${editable && !open && html`<button type="button" class="tbr-go" disabled=${busy} onClick=${show}>${I('Layers3', 13)}${n + 1}차 시작${done ? ' (추가 작업)' : ''}</button>`}
  ${editable && open && html`<div class="tbr-form" onKeyDown=${e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); } }}>
   <b class="tbr-ft">${n + 1}차로 올리기</b>
   <input type="text" class="tbr-note" maxLength="120" aria-label="무엇이 늘었나요" placeholder="무엇이 늘었나요? (예: 상세 2종 추가)" value=${note} onInput=${e => setNote(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); start(); } }} />
   <div class="tbr-sides" role="radiogroup" aria-label="누구 사정">${Object.entries(DUE_SIDES).map(([k, l]) => html`<button type="button" key=${k} role="radio" aria-checked=${side === k} aria-pressed=${side === k} onClick=${() => setSide(k)}>${l}</button>`)}</div>
   <label class="tbr-due"><span>새 마감</span><input type="date" aria-label="새 마감" value=${due} onInput=${e => setDue(e.target.value)} /><small>${x.due ? `지금 ${shortDate(x.due)}` : '마감 없음'}</small></label>
   ${done ? html`<p class="tbr-hint">${I('Info', 12)}완료를 풀고 진행 중으로 바꿔요. 다시 완료할 때 전체 기간 · 시간으로 새로 적어요.</p>` : ''}
   <span class="tbr-acts"><button type="button" class="secondary-button small" onClick=${() => setOpen(false)}>취소</button><button type="button" class="primary-button small" disabled=${busy || !side} onClick=${start}>${I('Check', 13)}${n + 1}차 시작</button></span>
  </div>`}
 </div>`;
}
// 프로젝트 미팅(11-12, 사용자 '업무 줄에 미팅일 적는 걸 작게 · 개요는 며칠, 누르면 몇 시까지 · 한 프로젝트 5차 이상도 · 히스토리도 어느 정도'):
// meetings [{id, day, time, note, by, at, moves[{day, time, at, by}]}] — 날짜 · 시간 순으로 저장하고 차수 = 순서(1차 ~ n차, 40개까지). moves = 그 미팅이 옮겨지기 전 날짜(최근 5번).
// 업무 줄: 다음 미팅(오늘 · 내일 · 날짜) → 없으면 마지막 미팅(회색) → 없으면 줄에 마우스를 올릴 때만 '미팅'. 누르면 작은 창: 1차 ~ n차(날짜 · 시간 · 메모 · 옮긴 이력) + 추가 · 고치기.
// 바뀐 내용은 업무 기록(kind 'meet')에도 남는다. A·B 디자인팀 탭에서는 보기만.
const MEET_HM = /^([01]\d|2[0-3]):[0-5]\d$/;
const meetSort = list => [...list].sort((a, b) => `${a.day} ${a.time || '24:00'}`.localeCompare(`${b.day} ${b.time || '24:00'}`));
function normMeets(v) {
 return meetSort((Array.isArray(v) ? v : []).filter(m => m && DATE_RE.test(m.day || '')).map((m, i) => ({id: String(m.id || `m${i}-${m.day}`), day: m.day, time: MEET_HM.test(m.time || '') ? m.time : '', note: String(m.note || '').slice(0, 60), by: String(m.by || ''), at: String(m.at || ''),
  moves: (Array.isArray(m.moves) ? m.moves : []).filter(h => h && DATE_RE.test(h.day || '')).slice(-5).map(h => ({day: h.day, time: MEET_HM.test(h.time || '') ? h.time : '', at: String(h.at || ''), by: String(h.by || '')}))}))).slice(-40);
}
const seoulHM = () => new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(new Date());
const meetWhen = m => `${hpDay(m.day)} ${m.time || '시간 미정'}`;
function meetState(x) {
 const list = x.meetings || [], t = today(), hm = seoulHM(), past = m => m.day < t || (m.day === t && !!m.time && m.time < hm);
 const iNext = list.findIndex(m => !past(m)), i = iNext >= 0 ? iNext : list.length - 1, m = list[i];
 if (!m) return {list, i: -1, past, label: '실제 미팅일', cls: 'empty', tip: '실제 미팅일 · 시간 적기'};
 const dl = m.day === t ? '오늘' : m.day === offsetDate(t, 1) ? '내일' : shortDate(m.day);
 return {list, i, past, label: `${i + 1}차 ${dl}`, cls: iNext < 0 ? 'past' : m.day === t ? 'today' : 'next', tip: `${iNext < 0 ? '지난 미팅' : '다음 미팅'} ${i + 1}차 · ${meetWhen(m)}${m.note ? ` · ${m.note}` : ''} · 모두 ${list.length}번 (눌러서 보기)`};
}
// 미팅 시간 고르기(11-17, 사용자 '분 단위 이상해'): 기본 time 입력(step 10분)은 브라우저 목록이 10 · 20 · … · 50 뒤에 지금 시각의 분(04)이 끼는 등
// 들쭉날쭉해서 앱 모양 작은 창으로 바꿈. 시 00~23(6칸 × 4줄, 07시 전 · 22시 뒤는 흐리게) · 분 5분 간격(6칸 × 2줄) · 시간 미정. 24시간 표기(목록과 같게).
// 시를 고르면 분은 그대로(없으면 00), 분을 고르면 닫힘. 창은 fixed(목록 스크롤 칸 안 고치기 줄에서도 안 잘리게) — 스크롤하면 닫힘.
function TimePick({value = '', onChange, label = '시간', disabled = false}) {
 const [open, setOpen] = useState(false), wrap = useRef(null), btn = useRef(null), pop = useRef(null);
 usePopFit(open, pop, btn);
 useEffect(() => {
  if (!open) return;
  const off = e => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); }, sc = e => { if (!(pop.current && pop.current.contains(e.target))) setOpen(false); };
  document.addEventListener('pointerdown', off, true); window.addEventListener('scroll', sc, true);
  const f = pop.current && (pop.current.querySelector('.tpk-grid.h button.on') || pop.current.querySelector('.tpk-grid.h button[data-h="10"]')); if (f) f.focus({preventScroll: true});
  return () => { document.removeEventListener('pointerdown', off, true); window.removeEventListener('scroll', sc, true); };
 }, [open]);
 const [h, m] = MEET_HM.test(value) ? value.split(':') : ['', ''];
 const close = () => { setOpen(false); if (btn.current) btn.current.focus({preventScroll: true}); };
 const HS = Array.from({length: 24}, (_, i) => String(i).padStart(2, '0')), MS = Array.from({length: 12}, (_, i) => String(i * 5).padStart(2, '0'));
 return html`<span class=${cx('tpk', open && 'open')} ref=${wrap} onKeyDown=${e => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }}>
  <button type="button" ref=${btn} class=${cx('tpk-btn', !value && 'empty')} aria-label=${label} aria-haspopup="dialog" aria-expanded=${open} disabled=${disabled} onClick=${() => setOpen(v => !v)}>${I('Clock', 13)}<span>${value || '시간'}</span>${I('ChevronDown', 12)}</button>
  ${open && html`<div class="tpk-pop" ref=${pop} role="dialog" aria-label=${label}>
   <div class="tpk-lab">시</div>
   <div class="tpk-grid h">${HS.map(hh => html`<button type="button" key=${hh} data-h=${hh} class=${cx(hh === h && 'on', (hh < '07' || hh > '22') && 'dim')} aria-pressed=${hh === h} aria-label=${`${hh}시`} onClick=${() => onChange(`${hh}:${m || '00'}`)}>${hh}</button>`)}</div>
   <div class="tpk-lab">분</div>
   <div class="tpk-grid m">${MS.map(mm => html`<button type="button" key=${mm} class=${cx(mm === m && 'on')} aria-pressed=${mm === m} aria-label=${`${mm}분`} onClick=${() => { onChange(`${h || '10'}:${mm}`); close(); }}>${mm}</button>`)}</div>
   <div class="tpk-foot"><button type="button" class="text-button" onClick=${() => { onChange(''); close(); }}>시간 미정</button><b>${value || '—'}</b></div>
  </div>`}
 </span>`;
}
function TeamMeetPanel({x, busy = false, onPatch, editable = true, inline = false}) {
 const s = meetState(x), list = s.list, t = today(), who = tlViewer() || '', ul = useRef(null);
 const [day, setDay] = useState(''), [time, setTime] = useState(''), [note, setNote] = useState(''), [ed, setEd] = useState(null), [del, setDel] = useState('');
 // 지우기 확인은 4초 뒤 풀림.
 useEffect(() => { if (!del) return; const k = setTimeout(() => setDel(''), 4000); return () => clearTimeout(k); }, [del]);
 // 다음 미팅(없으면 마지막)이 보이게 목록만 스크롤.
 useEffect(() => { const u = ul.current; if (!u) return; const el = u.querySelector('li.today, li.next') || u.lastElementChild; if (el) u.scrollTop = Math.max(0, el.offsetTop + el.offsetHeight - u.clientHeight + 4); }, []);
 const put = (next, text) => onPatch(x, {meetings: meetSort(next).slice(-40)}, text);
 const nth = (d, tm) => list.filter(m => `${m.day} ${m.time || '24:00'}` <= `${d} ${tm || '24:00'}`).length + 1;
 // 추가할 차수: 날짜를 고르기 전엔 다음 차수(지금 n번 + 1), 고르면 날짜 순 자리.
 const addN = DATE_RE.test(day) ? nth(day, MEET_HM.test(time) ? time : '') : list.length + 1;
 const add = async () => {
  if (busy || !DATE_RE.test(day)) return;
  const m = {id: uuid().slice(0, 8), day, time: MEET_HM.test(time) ? time : '', note: note.trim().slice(0, 60), by: who, at: nowIso(), moves: []};
  const next = meetSort([...list, m]);
  await put(next, `실제 미팅일 ${next.indexOf(m) + 1}차 ${meetWhen(m)} 추가${m.note ? ` · ${m.note}` : ''}`);
  setDay(''); setTime(''); setNote('');
 };
 const saveEd = async () => {
  const o = list.find(m => m.id === ed.id); if (!o || busy || !DATE_RE.test(ed.day)) return;
  const tm = MEET_HM.test(ed.time) ? ed.time : '', nt = ed.note.trim().slice(0, 60), moved = o.day !== ed.day || o.time !== tm;
  if (!moved && nt === o.note) { setEd(null); return; }
  const m = {...o, day: ed.day, time: tm, note: nt, moves: moved ? [...(o.moves || []), {day: o.day, time: o.time, at: nowIso(), by: who}].slice(-5) : o.moves || []};
  const next = meetSort(list.map(v => (v.id === o.id ? m : v)));
  await put(next, moved ? `실제 미팅일 ${next.indexOf(m) + 1}차 ${meetWhen(o)} → ${meetWhen(m)}` : `실제 미팅일 ${next.indexOf(m) + 1}차 메모 ${nt || '지움'}`);
  setEd(null);
 };
 const remove = async m => { if (busy) return; if (del !== m.id) { setDel(m.id); return; } await put(list.filter(v => v.id !== m.id), `실제 미팅일 ${list.indexOf(m) + 1}차 ${meetWhen(m)} 지움`); setDel(''); setEd(null); };
 const keyEd = e => { if (e.key === 'Enter') { e.preventDefault(); saveEd(); } };
 const row = (m, i) => {
  const cls = s.past(m) ? 'past' : m.day === t ? 'today' : i === s.i ? 'next' : 'later';
  if (ed && ed.id === m.id) return html`<li key=${m.id} class="editing"><b class="n">${i + 1}차</b>
   <div class="pjm-ed"><input type="date" aria-label=${`${i + 1}차 미팅 날짜`} value=${ed.day} onInput=${e => setEd(o => ({...o, day: e.target.value}))} onKeyDown=${keyEd} /><${TimePick} value=${ed.time} label=${`${i + 1}차 미팅 시간`} onChange=${v => setEd(o => ({...o, time: v}))} />
    <input type="text" class="pjm-note-in" maxLength="60" aria-label=${`${i + 1}차 미팅 메모`} placeholder="메모 (예: 시안 리뷰)" value=${ed.note} onInput=${e => setEd(o => ({...o, note: e.target.value}))} onKeyDown=${keyEd} />
    <span class="pjm-acts"><button type="button" class=${cx('text-button pjm-del', del === m.id && 'sure')} disabled=${busy} onClick=${() => remove(m)}>${del === m.id ? '지울까요?' : '지우기'}</button><button type="button" class="secondary-button small" onClick=${() => { setEd(null); setDel(''); }}>취소</button><button type="button" class="primary-button small" disabled=${busy || !DATE_RE.test(ed.day)} onClick=${saveEd}>저장</button></span></div></li>`;
  const mv = m.moves || [];
  return html`<li key=${m.id} class=${cls} title=${[m.by ? `${m.by} 적음` : '', mv.length ? `옮긴 이력: ${mv.map(h => `${hpDay(h.day)} ${h.time || '시간 미정'}`).join(' → ')} → 지금` : ''].filter(Boolean).join(' · ')}>
   <b class="n">${i + 1}차</b><span class="d">${hpDay(m.day)}</span><span class=${cx('t', !m.time && 'none')}>${m.time || '시간 미정'}</span>
   <span class="tg">${cls === 'today' ? html`<em class="tag-today">오늘</em>` : cls === 'next' ? html`<em class="tag-next">다음</em>` : ''}${mv.length ? html`<i class="mv">${I('History', 10)}${mv.length}</i>` : ''}</span>
   <span class="note">${m.note}</span>
   ${editable ? html`<span class="pjm-racts"><button type="button" class="icon-button pjm-pen" aria-label=${`${i + 1}차 미팅 고치기`} title="날짜 · 시간 · 메모 고치기" disabled=${busy} onClick=${() => { setDel(''); setEd({id: m.id, day: m.day, time: m.time, note: m.note}); }}>${I('Pencil', 12)}</button><button type="button" class=${cx('pjm-x', del === m.id && 'sure')} aria-label=${del === m.id ? `${i + 1}차 미팅 지우기 확인` : `${i + 1}차 미팅 지우기`} title=${del === m.id ? '한 번 더 누르면 지워져요' : '지우기'} disabled=${busy} onClick=${() => remove(m)}>${del === m.id ? '지울까요?' : I('Trash2', 12)}</button></span>` : html`<span></span>`}</li>`;
 };
 return html`<div class=${cx('pjm-panel', inline && 'inline')}>
  ${!inline && html`<div class="pjm-head"><strong>${I('MessagesSquare', 14)}실제 미팅일</strong><span>${list.length ? `모두 ${list.length}번${s.cls !== 'past' && s.i >= 0 ? ` · 다음 ${s.i + 1}차` : ''}` : '아직 없어요'}</span></div>`}
  ${list.length ? html`<ul class="pjm-list" ref=${ul}>${list.map(row)}</ul>` : !editable ? html`<p class="pjm-none">적힌 미팅이 없어요.</p>` : ''}
  ${editable && html`<div class="pjm-add"><input type="date" aria-label="새 미팅 날짜" value=${day} onInput=${e => setDay(e.target.value)} /><${TimePick} value=${time} label="새 미팅 시간" onChange=${setTime} />
   <input type="text" class="pjm-note-in" maxLength="60" aria-label="새 미팅 메모" placeholder="메모 (예: 킥오프 · 시안 리뷰)" value=${note} onInput=${e => setNote(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
   <button type="button" class="primary-button small pjm-go" disabled=${busy || !DATE_RE.test(day)} title=${DATE_RE.test(day) ? '' : '날짜를 먼저 골라 주세요'} onClick=${add}>${I('Plus', 13)}${addN}차 추가</button>
   ${addN <= list.length && html`<small class="pjm-hint">${hpDay(list[addN - 1].day)} ${addN}차보다 앞 날짜라 ${addN}차로 들어가요 · 뒤 미팅 차수는 하나씩 밀려요</small>`}</div>`}
 </div>`;
}
function TeamMeetChip({x, busy = false, onPatch, editable = true}) {
 const [open, setOpen] = useState(false), wrap = useRef(null), btn = useRef(null), pop = useRef(null), s = meetState(x);
 usePopFit(open, pop, btn);
 useEffect(() => { if (!open) return; const off = e => { if (wrap.current && !wrap.current.contains(e.target)) setOpen(false); }; document.addEventListener('pointerdown', off, true); return () => document.removeEventListener('pointerdown', off, true); }, [open]);
 if (!s.list.length && !editable) return '';
 return html`<span class=${cx('pjm', open && 'open')} ref=${wrap} onKeyDown=${e => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); if (btn.current) btn.current.focus({preventScroll: true}); } }}>
  <button type="button" ref=${btn} class=${cx('pjm-chip', s.cls)} aria-haspopup="dialog" aria-expanded=${open} aria-label=${s.i >= 0 ? `실제 미팅일: ${s.tip}` : '실제 미팅일 적기'} title=${s.tip} onClick=${() => setOpen(v => !v)}>${I('MessagesSquare', 12)}${s.label}</button>
  ${open && html`<div class="pjm-pop" ref=${pop} role="dialog" aria-label=${`실제 미팅일: ${x.title}`}><${TeamMeetPanel} x=${x} busy=${busy} onPatch=${onPatch} editable=${editable} /></div>`}
 </span>`;
}
function TeamMini({x, cmap, onOpen, showWho = true, extra, self = ''}) {
 const d = dDay(x.due), co = self ? teamList(x.assignee).filter(n => n !== self) : [];
 return html`<button type="button" class=${cx('tb-mini', x.status === 'doing' && 'doing', x.issue && 'has-issue', teamDelayed(x) && 'late', x.status === 'hold' && 'hold')} title=${teamLate(x) ? `마감 ${shortDate(x.due)} 지남${x.status === 'hold' ? ' · 보류' : ''}` : undefined} onClick=${() => onOpen(x.id)}>
  <span class=${cx('dday', x.status === 'hold' ? 'hold' : d.cls)}>${d.label}</span>
  <span class="tb-mini-main"><strong><span class="tb-mini-t">${x.title}</span><${TeamRoundTag} x=${x} />${teamDelayed(x) && html`<${TeamLateTag} x=${x} />`}${co.length > 0 && html`<span class="tb-co" title=${`함께: ${co.join(', ')}`}>${I('Users', 12)}${co.map(n => html`<i key=${n}>${n.slice(0, 1)}</i>`)}</span>`}</strong><small>${[showWho && teamWho(x.assignee), teamStartLabel(x) || statuses[x.status], x.checklist.length ? `세부 ${checkStat(x).done}/${x.checklist.length}` : '', cmap[x.id] ? `댓글 ${cmap[x.id]}` : ''].filter(Boolean).join(' · ')}</small></span>
  ${x.issue && html`<span class=${'tb-issue ' + x.issue}>${I('AlertCircle', 12)}${TEAM_ISSUES[x.issue]}</span>`}
  ${extra}
  <span class="tb-prog"><i><b style=${`width:${x.progress || 0}%`}></b></i><em>${x.progress || 0}%</em></span>
 </button>`;
}

// 비슷한 업무 찾기(업무 추가 · 업무보고 잇기): 적은 글과 업무 제목 · 세부 업무 이름에서 겹치는 낱말 수(2자 이상, '진행' · '시안' 같은 흔한 말 제외).
const TEAM_STOP = new Set(['진행', '진행중', '제작', '작업', '업무', '완료', '수정', '확인', '검토', '정리', '준비', '반영', '오늘', '내일', '예정', '관련', '그리고', '하기', '전달', '공유', '시안', '디자인', '요청', '최종', '1차', '2차', '3차']);
const teamToks = t => String(t || '').toLowerCase().split(/[\s\-–—_\[\]\(\)\{\}·,./:;!?'"|~+]+/).filter(w => w.length >= 2 && !TEAM_STOP.has(w));
const teamSim = (text, x) => { const a = teamToks(text); if (!a.length) return 0; const b = [...teamToks(x.title), ...x.checklist.flatMap(c => teamToks(c.text))]; return a.filter(w => b.some(v => v.includes(w) || w.includes(v))).length; };
const teamSimilar = (text, items, n = 3) => items.map(x => ({x, n: teamSim(text, x)})).filter(o => o.n > 0).sort((p, q) => q.n - p.n || teamOrder(p.x, q.x)).slice(0, n).map(o => o.x);
// 팀원이 추가한 업무(이현성이 아닌 사람이 등록): 모두에게 'OOO 추가', 이현성 화면에는 7일 안에 들어와 아직 열어 보지 않은 남은 업무를 '새로'로(lhs_seen).
const teamByMember = x => !!x.author_name && x.author_name !== ADMIN_NAME;
const teamIsNew = x => teamByMember(x) && !x.lhs_seen && x.status !== 'done' && Date.now() - Date.parse(x.created_at || 0) < 7 * 864e5;
// 새 업무 NEW(10-30): 등록하고 7시간 안의 남은 업무는 누가 추가했든 모두의 업무 리스트에서 제목 바로 옆에 작은 NEW. 7시간이 지나면 저절로 사라진다.
const TEAM_NEW_MS = 7 * 36e5;
const teamFresh = x => x.status !== 'done' && Date.now() - Date.parse(x.created_at || '') < TEAM_NEW_MS;
const TeamNewTag = ({x}) => html`<span class="tb-new" title=${`${teamDay(inSeoul(x.created_at))} ${teamClock(x.created_at)} 추가 · 7시간 동안 보여요`}>NEW</span>`;
// NEW가 있는 동안만 1분마다 다시 그려서 7시간이 지나면 새로고침 없이 지운다(절전에서 깨어나도 1분 안에 맞춰짐).
function useFreshTick(list) { const [, tick] = useState(0), on = list.some(x => teamFresh(x) || (x.checklist || []).some(c => checkTag(c))); useEffect(() => { if (!on) return; const h = setInterval(() => tick(n => n + 1), 60000); return () => clearInterval(h); }, [on]); }
// 업무를 추가하기 전에 비슷한 남은 업무를 먼저 보여 준다. 누르면 적은 글을 그 업무의 세부 업무로 넣고, Enter는 그대로 새 업무.
function TeamSimilar({text, items, busy, onPick}) {
 const t = String(text || '').trim(); if (t.length < 2) return null;
 const list = teamSimilar(t, items); if (!list.length) return null;
 return html`<div class="tb-sim" role="group" aria-label="비슷한 업무"><span class="tb-sim-label">${I('Sparkles', 13)}비슷한 업무가 있어요 · 같은 일이면 세부 업무로 넣어 주세요</span><div class="tb-sim-list">${list.map(x => html`<button type="button" key=${x.id} class="tb-sim-opt" disabled=${busy} title=${`‘${t}’을 이 업무의 세부 업무로 넣기`} onMouseDown=${e => e.preventDefault()} onClick=${() => onPick(x, t)}><span class="tb-sim-main"><strong>${x.title}</strong><small>${[teamWho(x.assignee), statuses[x.status], x.checklist.length ? `세부 ${x.checklist.length}` : ''].filter(Boolean).join(' · ')}</small></span><em>${I('Plus', 12)}세부 업무로 넣기</em></button>`)}</div><small class="tb-sim-or">다른 일이면 그대로 Enter로 새 업무를 만들어요</small></div>`;
}
// 팀원이 새로 추가한 업무(이현성 화면): 누르면 열기(열면 '새로'가 지워짐), 모두 확인.
function TeamNewAdds({items, busy, onOpen, onSeen}) {
 const fresh = items.filter(teamIsNew).sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
 if (!fresh.length) return null;
 return html`<div class="tb-newadd">${I('Sparkles', 14)}<b>팀원이 새로 추가한 업무 ${fresh.length}</b><span class="tb-newadd-list">${fresh.slice(0, 3).map(x => html`<button type="button" key=${x.id} class="tb-newadd-chip" title=${`${x.author_name} 추가 · 열기`} onClick=${() => onOpen(x.id)}><i class="fresh-dot"></i>${x.author_name}<span>${x.title}</span></button>`)}${fresh.length > 3 ? html`<small>외 ${fresh.length - 3}건</small>` : ''}</span>${onSeen && html`<button type="button" class="text-button" disabled=${busy} onClick=${() => onSeen(fresh)}>모두 확인</button>`}</div>`;
}

function TeamStatus({meet = null, onMeetAdd, onMeetRemove, onMeetEdit, stab, onStab, items, doneItems = [], kpi, issues, cmap, onOpen, onGo, isAdmin, onPatch, onImport, onCreate, onReorder, who, onWho, onChecklist, onHandoff, busy, me, onAvatar, onSeen = null, abTidy = null, notes = null}) {
 const [view, setViewState] = useState(() => { try { return localStorage.getItem('ps.teamView') === 'timeline' ? 'timeline' : 'list'; } catch { return 'list'; } });
 const setView = v => { setViewState(v); try { localStorage.setItem('ps.teamView', v); } catch {} };
 const people = [...SEATS.map(s => ({key: s.key, name: s.name, list: items.filter(x => teamHas(x, s.name))}))];
 const tiles = [['진행 중', kpi.doing, () => onGo('status', 'all'), ''], ['오늘·내일 마감', kpi.soon, () => onGo('due'), kpi.soon ? 'warn' : ''], ['지난 마감', kpi.late, () => onGo('due'), kpi.late ? 'alert' : ''], ['특이사항', kpi.issue, () => onGo('issues'), kpi.issue ? 'alert' : ''], ['미배정', kpi.none, () => onGo('status', 'none'), kpi.none ? 'warn' : '']];
 return html`<section class="tb-status">
  ${issues.length > 0 && html`<div class="tb-alert">${I('AlertCircle', 16)}<strong>특이사항 ${issues.length}</strong><span>${issues[0].title} · ${TEAM_ISSUES[issues[0].issue]}${issues[0].issue_note ? ` · ${issues[0].issue_note}` : ''}</span><button type="button" class="text-button" onClick=${() => onGo('issues')}>모두 보기${I('ChevronRight', 13)}</button></div>`}
  <div class=${cx('tb-split', view === 'timeline' && 'tl-on')}><div class="tb-left"><${TeamMeetings} doc=${meet} isAdmin=${isAdmin} busy=${busy} onAdd=${onMeetAdd} onRemove=${onMeetRemove} onEdit=${onMeetEdit} />${abTidy}<${TeamAssignList} view=${view} onView=${setView} stab=${stab} onStab=${onStab} items=${items} doneItems=${doneItems} cmap=${cmap} onOpen=${onOpen} isAdmin=${isAdmin} onPatch=${onPatch} onImport=${onImport} onCreate=${onCreate} onReorder=${onReorder} filter=${who} onFilter=${onWho} onChecklist=${onChecklist} onHandoff=${onHandoff} onSeen=${onSeen} busy=${busy} notes=${notes} me=${me} /></div>
  <div class="tb-people">${people.map(p => { const doing = p.list.filter(x => x.status === 'doing').sort(teamOrder), wait = p.list.filter(x => x.status !== 'doing').sort(teamOrder), late = p.list.filter(teamDelayed).length, avg = p.list.length ? Math.round(p.list.reduce((a, x) => a + (x.progress || 0), 0) / p.list.length) : 0; return html`<article class="tb-person" key=${p.key}>
   <div class="tb-person-head">${p.key === 'none' ? html`<span class="avatar ghost">?</span>` : html`<${Av} name=${p.name} editable=${me && (p.name === me.name || me.name === ADMIN_NAME)} busy=${busy} onPick=${f => onAvatar(f, p.name)} />`}<div><strong>${p.name}<${RoleTag} name=${p.name} /></strong><small>진행 ${doing.length} · 대기 ${wait.length}${late ? html` · <b class="late">지연 ${late}</b>` : ''} · 평균 ${avg}%</small></div><button type="button" class="text-button" onClick=${() => onGo('status', p.key === 'none' ? 'none' : p.name)}>목록${I('ChevronRight', 13)}</button></div>
   <div class="tb-sub"><span>지금 하는 일</span></div>${doing.length ? doing.map(x => html`<${TeamMini} key=${x.id} x=${x} cmap=${cmap} onOpen=${onOpen} showWho=${false} self=${p.name} />`) : html`<p class="tb-none">진행 중인 업무가 없어요.</p>`}
   ${wait.length > 0 && html`<${Fragment}><div class="tb-sub"><span>대기 · 보류</span></div>${wait.slice(0, 6).map(x => html`<${TeamMini} key=${x.id} x=${x} cmap=${cmap} onOpen=${onOpen} showWho=${false} self=${p.name} />`)}${wait.length > 6 && html`<button type="button" class="tb-more" onClick=${() => onGo('status', p.key === 'none' ? 'none' : p.name)}>외 ${wait.length - 6}건 더 보기</button>`}<//>`}
  </article>`; })}</div></div>
 </section>`;
}

// 오늘 미팅: 이현성 일정(A·B 보드)을 이현성 화면에서 요약해 둔 문서(items/C-meet-lhs)를 업무 리스트 위에 얇게 보여준다.
// 이현성은 여기서 바로 미팅을 넣을 수 있다(오늘의 공유 일정 칸과 같은 입력 방식, 이현성 혼자 일정으로 저장되어 A·B 보드 일정에도 같이 보인다). 여기서 넣은 미팅은 x로 지운다.
// A·B 보드에서도 같은 틀로 쓴다(그 보드에서 보이는 이현성 일정으로 만든 doc, 누르면 일정 상세).
const josaWa = n => { const c = String(n || '').charCodeAt(String(n || '').length - 1) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 === 0 ? '와' : '과'; };
const meetIcon = () => html`<svg class="tb-meet-ico" width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true"><path d="M5.21 3.94H16.79C18.53 3.94 19.94 5.35 19.94 7.09V17.61C19.94 18.71 19.04 19.61 17.94 19.61H4.06C2.96 19.61 2.06 18.71 2.06 17.61V7.09C2.06 5.35 3.47 3.94 5.21 3.94Z" fill="#D3D3D3"/><path d="M4.06 3.94H17.94C19.04 3.94 19.94 4.84 19.94 5.94V7.9H2.06V5.94C2.06 4.84 2.96 3.94 4.06 3.94Z" fill="#C6C6C6"/><path d="M7.44 2.39C8.01 2.39 8.48 2.86 8.48 3.43V4.47H6.4V3.43C6.4 2.86 6.87 2.39 7.44 2.39Z" fill="#C6C6C6"/><path d="M14.56 2.39C15.13 2.39 15.6 2.86 15.6 3.43V4.47H13.52V3.43C13.52 2.86 13.99 2.39 14.56 2.39Z" fill="#C6C6C6"/></svg>`;
function TeamMeetings({doc, isAdmin = false, busy = false, onAdd, onRemove, onEdit, onOpen}) {
 const [, tick] = useState(0), [slot, setSlot] = useState(null), [edit, setEdit] = useState(null), titleRef = useRef(null), editRef = useRef(null);
 useEffect(() => { const h = setInterval(() => tick(n => n + 1), 60000); return () => clearInterval(h); }, []);
 const t = today(), raw = doc && doc.days && Array.isArray(doc.days[t]) ? doc.days[t] : [];
 const list = raw.filter(m => m && typeof m === 'object').map(m => ({id: String(m.id || ''), c: !!m.c, start: TIME_RE.test(m.start || '') ? m.start : '', end: TIME_RE.test(m.end || '') ? m.end : '', title: String(m.title || ''), private: !!m.private, with: cOnly() ? '' : String(m.with || '')}));
 const now = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false}).format(new Date());
 const on = m => !!m.start && m.start <= now && (m.end || m.start) > now, past = m => !!m.start && (m.end || m.start) <= now;
 const cur = list.find(on), next = list.find(m => m.start && m.start > now);
 const canAdd = isAdmin && !!onAdd;
 // 이현성이 C에서 고칠 수 있는 미팅: 개인 일정(제목이 가려져 있음) 빼고 모두. A·B에서는 줄을 누르면 일정 상세가 열려 거기서 고친다.
 const canEdit = m => isAdmin && !!onEdit && !onOpen && !!m.id && !m.private;
 // 처음 시간: 다음 정각(최대 21시). 오늘 미팅이 그보다 늦게 끝나면 그 끝 시간부터.
 const open = () => {
  const base = fromMin(Math.min(21 * 60, (Math.floor(toMin(now) / 60) + 1) * 60)), ends = list.filter(m => m.end).map(m => m.end).sort(), lastEnd = ends[ends.length - 1];
  const st = lastEnd && toMin(lastEnd) > toMin(base) && toMin(lastEnd) < 21 * 60 ? lastEnd : base;
  setEdit(null); setSlot({start: st, end: fromMin(Math.min(toMin(st) + 60, 1439)), title: ''});
  setTimeout(() => { if (titleRef.current) titleRef.current.focus(); }, 0);
 };
 const startEdit = m => { setSlot(null); setEdit({id: m.id, start: m.start, end: m.end, title: m.title}); setTimeout(() => { if (editRef.current) { editRef.current.focus(); editRef.current.select(); } }, 0); };
 const check = st => { const title = st.title.trim(); if (!meetFilled(title)) return null; if (st.start && st.end && toMin(st.end) <= toMin(st.start)) { toast.error('끝나는 시간을 시작 시간보다 뒤로 맞춰 주세요.'); return null; } return {title: title.slice(0, 150), start: st.start, end: st.start ? st.end : ''}; };
 async function submit(e) { e.preventDefault(); if (!slot || busy) return; const v = check(slot); if (!v) { if (titleRef.current && !meetFilled(slot.title)) titleRef.current.focus(); return; } try { await onAdd(v); setSlot(null); } catch {} }
 async function submitEdit(e) { e.preventDefault(); if (!edit || busy) return; const v = check(edit); if (!v) return; try { await onEdit({id: edit.id, ...v}); setEdit(null); } catch {} }
 // 입력 줄: 오늘의 공유 일정 칸과 같은 모양(시작–끝, 제목, 저장, 취소). 추가·수정에 같이 쓴다.
 const formOf = (st, setSt, onSubmit, ref, label, key) => html`<form key=${key} class="agenda-row slot-form tb-meet-form" aria-label=${label} onSubmit=${onSubmit} onKeyDown=${e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); setSt(null); } }} onFocusOut=${e => { const f = e.currentTarget; setTimeout(() => { if (f.isConnected && !f.contains(document.activeElement)) setSt(x => (x && !x.title.trim() ? null : x)); }, 0); }}>
   <span class="slot-times"><input type="time" aria-label="시작 시간" value=${st.start} onChange=${e => { const v = e.target.value; setSt(x => { if (!x) return x; if (!TIME_RE.test(v)) return {...x, start: v}; const dur = TIME_RE.test(x.start) && TIME_RE.test(x.end) ? Math.max(15, toMin(x.end) - toMin(x.start)) : 60; return {...x, start: v, end: fromMin(Math.min(toMin(v) + dur, 1439))}; }); }} /><span>–</span><input type="time" aria-label="끝 시간" value=${st.end} onChange=${e => { const v = e.target.value; setSt(x => x && {...x, end: v}); }} /></span>
   <input ref=${ref} class="slot-title" aria-label="미팅 제목" placeholder="어떤 미팅인가요? Enter로 저장" maxLength="150" value=${st.title} onInput=${e => { const v = e.target.value; setSt(x => x && {...x, title: v}); }} />
   <button class="slot-ok" aria-label="저장" title="저장" disabled=${busy || !meetFilled(st.title)}>${I('Check', 14)}</button><button type="button" class="slot-cancel" aria-label="취소" title="취소" onClick=${() => setSt(null)}>${I('X', 14)}</button>
   <${MeetTagPick} title=${st.title} disabled=${busy} focus=${() => ref.current} onChange=${v => setSt(x => x && {...x, title: v})} />
  </form>`;
 const none = !doc ? '이현성 일정이 아직 공유되지 않았어요.' : '오늘 잡힌 미팅이 없어요.';
 // 미팅 태그: 제목 맨 앞 [내부] · [PRE] 등 → 띠 색 · 줄 앞 칩(개인 일정은 제목이 가려져 있어 없음).
 const tagOf = m => (m.private ? {key: '', label: '', rest: m.title} : meetTag(m.title));
 // 하루 타임라인: 오늘의 공유 일정 줄과 같은 모양(9–19시 기준, 미팅이 그 밖이면 넓힘). 초록 = 지금부터 19시까지 비어 있는 시간, 빨간 선 = 지금.
 const WS = 9 * 60, WE = 19 * 60, nowM = toMin(now);
 const spans = list.filter(m => m.start).map(m => [toMin(m.start), m.end ? Math.max(toMin(m.end), toMin(m.start) + 15) : toMin(m.start) + 60]);
 const r0 = Math.floor(Math.min(WS, ...spans.map(x => x[0])) / 60) * 60, r1 = Math.ceil(Math.max(WE, ...spans.map(x => x[1])) / 60) * 60;
 const pct = m => ((Math.min(Math.max(m, r0), r1) - r0) / (r1 - r0)) * 100;
 const hours = []; for (let m = r0; m <= r1; m += 60) hours.push(m);
 const from = Math.max(WS, Math.ceil(nowM / 30) * 30), windows = from < WE ? freeWindows(spans, from, WE) : [];
 const strip = (doc || list.length) && html`<div class="strip tb-meet-strip" aria-hidden="true"><div class="strip-labels"><${PersonAv} name=${ADMIN_NAME} mini=${true} /></div><div class="strip-area"><div class="strip-hours">${hours.map(m => html`<span key=${m} class=${cx('strip-tick', (m / 60) % 2 === 1 && 'odd')} style=${`left:${pct(m)}%`}><span>${m / 60}</span></span>`)}</div>${hours.map(m => html`<i key=${'l' + m} class="strip-line" style=${`left:${pct(m)}%`}></i>`)}${windows.map(w => html`<i key=${'f' + w[0]} class="strip-free" title=${`비어 있는 시간 ${fromMin(w[0])}–${fromMin(w[1])}`} style=${`left:${pct(w[0])}%;width:${pct(w[1]) - pct(w[0])}%`}></i>`)}${nowM >= r0 && nowM <= r1 && html`<i class="strip-now" style=${`left:${pct(nowM)}%`}></i>`}<div class="strip-track">${list.filter(m => m.start).map((m, i) => { const a = toMin(m.start), b = m.end ? Math.max(toMin(m.end), a + 15) : a + 60, tg = tagOf(m); return html`<span key=${m.id || i} class=${cx('strip-block', tg.key && tg.key !== 'etc' ? 'mt-' + tg.key : m.with ? 'joint' : 'lhs', m.private && 'private')} title=${`${m.start}${m.end ? '–' + m.end : ''} ${m.title}${m.with ? ` · ${m.with}${josaWa(m.with)}` : ''}`} style=${`left:${pct(a)}%;width:${Math.max(pct(b) - pct(a), 0.8)}%`}>${meetName(tg)}</span>`; })}</div></div></div>`;
 const row = (m, i) => {
  if (edit && edit.id === m.id) return formOf(edit, setEdit, submitEdit, editRef, '미팅 수정', 'edit-' + m.id);
  const tg = tagOf(m), inner = html`<span class="agenda-time">${m.start ? html`<strong>${m.start}</strong><small>${m.end ? '–' + m.end : ''}</small>` : html`<strong>종일</strong>`}</span><span class="agenda-title"><${MeetTag} t=${tg} /><span>${meetName(tg)}</span>${m.with ? html`<span class="tb-meet-with">${m.with}${josaWa(m.with)}</span>` : ''}${on(m) ? html`<span class="tb-meet-state now">지금</span>` : ''}</span>`, cls = cx('agenda-row ev tb-meet-row', on(m) && 'now', past(m) && 'past', m.private && 'private');
  if (onOpen && m.id) return html`<button type="button" key=${m.id} class=${cls} title="일정 열기" onClick=${() => onOpen(m.id)}>${inner}</button>`;
  const ed = canEdit(m);
  return html`<div key=${m.id || i} class=${cx(cls, ed && 'editable')} role=${ed ? 'button' : undefined} tabIndex=${ed ? 0 : undefined} title=${ed ? '눌러서 수정' : undefined} onClick=${ed ? () => startEdit(m) : undefined} onKeyDown=${ed ? e => { if (e.key === 'Enter' && e.target === e.currentTarget) { e.preventDefault(); startEdit(m); } } : undefined}>${inner}${ed && html`<span class="tb-meet-pen" aria-hidden="true">${I('Pencil', 13)}</span>`}${canAdd && m.c && m.id && onRemove && html`<button type="button" class="tb-meet-x" aria-label=${`${m.title} 지우기`} title="지우기" disabled=${busy} onClick=${e => { e.stopPropagation(); onRemove(m); }}>${I('X', 13)}</button>`}</div>`;
 };
 return html`<section class="tb-meet" aria-label="오늘 미팅">
  <div class="tb-meet-head">${meetIcon()}<strong>오늘 미팅</strong><small>이현성 · ${Number(t.slice(5, 7))}월 ${Number(t.slice(8))}일 (${'일월화수목금토'[new Date(t + 'T12:00:00Z').getUTCDay()]})</small><${MeetTagLegend} titles=${list.filter(m => !m.private).map(m => m.title)} />${cur ? html`<span class="tb-meet-state now">지금 미팅 중</span>` : next ? html`<span class="tb-meet-state">다음 ${next.start}</span>` : ''}</div>
  ${strip}
  ${list.length || canAdd || doc ? html`<div class="tb-meet-rows">${list.map(row)}${!list.length && !slot && html`<p class="tb-meet-empty">${none}</p>`}${canAdd && (slot ? formOf(slot, setSlot, submit, titleRef, '미팅 바로 추가', 'add') : html`<button type="button" class="agenda-row slot-add tb-meet-slot" onClick=${open}><span class="slot-plus">${I('Plus', 14)}</span><span>미팅 추가</span></button>`)}</div>` : html`<p class="tb-meet-empty">${none}</p>`}
 </section>`;
}

// 팀 현황의 전체 업무 리스트: 불러온·등록한 업무를 쭉 보고 줄마다 바로 담당을 정한다.
function TeamAssignList({view = 'list', onView, stab, onStab: pickStab, items, doneItems = [], cmap, onOpen, isAdmin, onPatch, onImport, onCreate, onReorder, filter, onFilter: setFilter, onChecklist, onHandoff, onSeen = null, busy, notes = null, me = null}) {
 const [checksOpen, setChecksOpen] = useState({}), [doneMore, setDoneMore] = useState(30);
 // 미팅 기록 탭(12-14): pane = 'list' | 'notes'(새로 열면 늘 업무 리스트), mnEdit = 쓰는 중인 글(탭을 오가도 남게 여기서 든다).
 // 파란 점 = 내가 미팅 기록 탭을 마지막으로 본 뒤 다른 사람이 쓰거나 고친 기록이 있음(이 기기 기준, ps.mnSeen.자리).
 const [pane, setPane] = useState('list'), [mnEdit, setMnEdit] = useState(null);
 const mnSeat0 = me ? me.id : '', mnList = notes ? notes.list : [];
 const mnSeen0 = useRef(null); if (mnSeen0.current === null) { let v = ''; try { v = localStorage.getItem('ps.mnSeen.' + mnSeat0) || ''; } catch {} mnSeen0.current = v; }
 const [mnSeen, setMnSeen] = useState(mnSeen0.current);
 const mnFresh = since => n => mnStamp(n) > since && (n.updated_by || n.by) !== mnSeat0;
 const mnNew = pane !== 'notes' && mnList.some(mnFresh(mnSeen));
 useEffect(() => { if (pane !== 'notes' || !notes) return; const t = [nowIso(), ...mnList.map(mnStamp)].sort().pop(); if (t > mnSeen) { setMnSeen(t); try { localStorage.setItem('ps.mnSeen.' + mnSeat0, t); } catch {} } }, [pane, mnList]);
 useFreshTick(items);
 const [title, setTitle] = useState(''), [assignee, setAssignee] = useState(null), [dueMode, setDueMode] = useState('none'), [dueDate, setDueDate] = useState(''), [priority, setPriority] = useState('share');
 const pick = assignee !== null ? assignee : filter !== 'all' && filter !== 'none' ? filter : '';
 const dueOf = () => dueMode === 'today' ? today() : dueMode === 'tomorrow' ? offsetDate(today(), 1) : dueMode === 'dayafter' ? offsetDate(today(), 2) : dueMode === 'date' ? dueDate : '';
 const names = teamNames();
 const unas = {key: 'none', label: '미배정', match: x => !teamList(x.assignee).length};
 const tlGroups = filter === 'all' ? [...names.map(n => ({key: n, label: n, name: n, match: x => teamHas(x, n)})), {...unas, hideEmpty: true}] : filter === 'none' ? [unas] : [{key: filter, label: filter, name: filter, match: x => teamHas(x, filter)}];
 const byWho = arr => filter === 'all' ? arr : filter === 'none' ? arr.filter(x => !x.assignee) : arr.filter(x => teamHas(x, filter));
 const pool = [...items, ...doneItems];
 // '내일' 탭: 착수 예정일(시작일)이 내일인 남은 업무. 상태가 아니라 날짜로 모은다(새 상태를 만들면 A·B 연결 맞추기 · 타임라인이 꼬임). 이 탭에서 추가하면 착수 예정일이 내일로 들어간다.
 const t1 = offsetDate(today(), 1);
 const inTab = (x, k) => k === 'all' ? x.status !== 'done' : k === 'tomorrow' ? x.status !== 'done' && x.start_on === t1 : x.status === k;
 const STABS = [['doing', '진행 중'], ['tomorrow', '내일'], ['todo', '예정'], ['hold', '보류'], ['done', '완료'], ['all', '남은 일 전체']];
 const list = byWho(pool.filter(x => inTab(x, stab))).sort(stab === 'done' ? (a, b) => doneAt(b).localeCompare(doneAt(a)) : teamOrder);
 const inStab = arr => arr.filter(x => inTab(x, stab));
 const cnt = arr => view === 'timeline' ? arr.filter(x => x.status !== 'done') : inStab(arr);
 const filters = [['all', '전체', cnt(pool).length], ['none', '미배정', cnt(pool).filter(x => !x.assignee).length], ...names.map(n => [n, n, cnt(pool).filter(x => teamHas(x, n)).length])];
 const assign = async (x, v) => { const next = teamToggle(x.assignee, v); await onPatch(x, {assignee: next}, next ? `담당 ${teamWho(next)}` : '담당 비움'); if (x.assignee && onHandoff) onHandoff(x, x.assignee, next); };
 // 비슷한 업무를 고르면: 적은 글을 그 업무의 세부 업무로 넣는다(새 업무를 만들지 않음).
 async function toSub(x, t) { try { await onChecklist(x, {type: 'add', texts: [t.slice(0, 200)]}); setTitle(''); setChecksOpen(o => ({...o, [x.id]: true})); toast.success(`‘${x.title}’의 세부 업무로 넣었어요.`); } catch {} }
 async function add(e) { e.preventDefault(); const t = title.trim(); if (!t || busy) return; const tmr = stab === 'tomorrow'; try { await onCreate({title: t.slice(0, 150), assignee: pick, due: dueOf(), priority, ...(tmr ? {start_on: t1} : {})}); setTitle(''); if (!tmr && stab !== 'todo' && stab !== 'all') pickStab('todo'); } catch {} }
 return html`<section class="tb-assign">
  <div class="tb-assign-head">${notes ? html`<div class="mn-tabs" role="tablist" aria-label="업무 리스트 · 미팅 기록">${[['list', '업무 리스트'], ['notes', '미팅 기록']].map(([k, l]) => html`<button type="button" role="tab" key=${k} class=${cx('mn-tab', pane === k && 'on')} aria-selected=${pane === k} onClick=${() => { if (pane === 'notes' && k !== 'notes') mnSeen0.current = mnSeen; setPane(k); }}>${l}${k === 'notes' && mnNew && html`<i class="mn-new" title="새 미팅 기록이 있어요"></i>`}</button>`)}</div>` : html`<div><strong>업무 리스트</strong></div>`}<div class="tb-head-right">${pane === 'notes' ? (!mnEdit && mnList.length > 0 && html`<button type="button" class="tb-import-btn" onClick=${() => setMnEdit(mnOpenDraft(mnSeat0, null))}>${I('Plus', 15)}미팅 기록 쓰기</button>`) : html`<${Fragment}>${onView && html`<div class="tb-view" role="group" aria-label="보기 방식">${[['list', 'List', '리스트'], ['timeline', 'ChartGantt', '타임라인']].map(([v, ic, l]) => html`<button type="button" key=${v} class=${cx(view === v && 'on')} aria-pressed=${view === v} aria-label=${l} title=${l} onClick=${() => onView(v)}>${I(ic, 16)}</button>`)}</div>`}${isAdmin && html`<button type="button" class="tb-import-btn" onClick=${onImport}>${I('Download', 15)}A 보드에서 불러오기</button>`}<//>`}</div></div>
  ${pane === 'notes' ? html`<${TeamNotes} kit=${notes} tasks=${items} onOpen=${onOpen} me=${me} isAdmin=${isAdmin} busy=${busy} edit=${mnEdit} onEdit=${setMnEdit} fresh=${mnFresh(mnSeen0.current)} />` : html`<${Fragment}><div class="tb-assign-tools"><div class="dv-who" role="group" aria-label="담당 필터">${filters.map(([v, l, n]) => html`<button type="button" key=${v} class="chip" aria-pressed=${filter === v} onClick=${() => setFilter(v)}>${l}<span>${n}</span></button>`)}</div>
   ${view !== 'timeline' && html`<form class="tb-assign-add" onSubmit=${add}>${I('Plus', 15)}<input aria-label="업무 추가" maxLength="150" placeholder=${stab === 'tomorrow' ? (pick ? `${teamWho(pick)}에게 줄 내일 업무 한 줄 추가 후 Enter` : '내일 할 업무 한 줄 추가 후 Enter') : pick ? `${teamWho(pick)}에게 줄 업무 한 줄 추가 후 Enter` : '업무 한 줄 추가 후 Enter (담당은 줄에서 바로 정하기)'} value=${title} onInput=${e => setTitle(e.target.value)} /><button class="tb-assign-go" disabled=${!title.trim() || busy} aria-label="추가">${I('ArrowRight', 15)}</button></form>`}
  </div>
  ${view !== 'timeline' && html`<${TeamSimilar} text=${title} items=${items} busy=${busy} onPick=${toSub} />`}
  ${isAdmin && html`<${TeamNewAdds} items=${items} busy=${busy} onOpen=${onOpen} onSeen=${onSeen} />`}

  ${view === 'timeline' ? html`<${Timeline} items=${items} groups=${tlGroups} coText=${x => teamList(x.assignee).length > 1 ? `함께: ${teamWho(x.assignee)}` : ''} onOpen=${onOpen} onPatch=${onPatch} busy=${busy} />` : html`<${Fragment}><div class="tb-stabs" role="tablist" aria-label="상태별 보기">${STABS.map(([k, l]) => html`<button type="button" role="tab" key=${k} class=${cx('tb-stab', 'st-' + k, stab === k && 'on')} aria-selected=${stab === k} title=${k === 'tomorrow' ? `착수 예정일이 내일(${shortDate(t1)})인 업무 · 여기서 추가하면 내일로 들어가요` : undefined} onClick=${() => pickStab(k)}><i></i>${l}<b>${byWho(pool.filter(x => inTab(x, k))).length}</b></button>`)}</div>
  <div class="tb-assign-list" data-sort-list>${!list.length ? html`<p class="tb-none pad">${stab === 'tomorrow' ? `내일(${shortDate(t1)}) 착수할 업무가 없어요. 위에서 한 줄 추가하면 착수 예정일이 내일로 들어가요.` : pool.length ? `${(STABS.find(t => t[0] === stab) || [])[1] || ''} 업무가 없어요.` : isAdmin ? '아직 업무가 없어요. A 보드에서 불러오거나 위에서 추가해 주세요.' : '아직 업무가 없어요.'}</p>` : (stab === 'done' ? list.slice(0, doneMore) : list).map(x => { const d = dDay(x.due), st = checkStat(x); return html`<div class=${cx('tb-arow', 'st-' + x.status, !x.assignee && x.status !== 'done' && 'unassigned', x.issue && 'has-issue')} key=${x.id} data-sort-id=${x.id}>
   ${list.length > 1 && stab !== 'done' && html`<${SortGrip} id=${x.id} label="끌어서 순서 바꾸기" onDrop=${onReorder} />`}<${TeamDuePick} x=${x} busy=${busy} onPatch=${onPatch} />
   <div class="tb-arow-main"><button type="button" class="tb-arow-title" onClick=${() => onOpen(x.id)}><strong>${isAdmin && teamIsNew(x) ? html`<i class="fresh-dot" title=${`${x.author_name}님이 새로 추가`}></i>` : ''}${x.title}</strong><${TeamRoundTag} x=${x} />${teamFresh(x) && html`<${TeamNewTag} x=${x} />`}${isAdmin && teamDueNew(x) && html`<${TeamDueTag} x=${x} />`}${isAdmin && teamRoundNew(x) && html`<${TeamRoundNewTag} x=${x} />`}${teamDelayed(x) && html`<${TeamLateTag} x=${x} />`}</button><span class="tb-arow-meta"><${TeamStatusPick} x=${x} busy=${busy} onPatch=${onPatch} />${x.src_board && !cOnly() && html`<span class="tag tb-src">${x.src_board}${x.topic_label ? ` · ${x.topic_label}` : ''}</span>`}${x.priority !== 'share' && html`<span class=${'tag priority-tag ' + x.priority}>${taskPriorities[x.priority]}</span>`}${x.issue && html`<span class=${'tag tb-issue ' + x.issue}>${TEAM_ISSUES[x.issue]}</span>`}${(t => t && html`<small>${t}</small>`)([teamByMember(x) ? `${x.author_name} 추가` : '', x.status === 'done' && doneAt(x) ? `${teamDay(inSeoul(doneAt(x)))} 완료` : '', teamStartLabel(x), x.progress ? `${x.progress}%` : '', cmap[x.id] ? `댓글 ${cmap[x.id]}` : ''].filter(Boolean).join(' · '))}<button type="button" class=${cx('tb-check-chip', checksOpen[x.id] && 'on', !st.total && 'empty')} aria-expanded=${!!checksOpen[x.id]} onClick=${() => setChecksOpen(o => ({...o, [x.id]: !o[x.id]}))}>${I('ListChecks', 12)}${st.total ? `세부 ${st.done}/${st.total}` : '세부 업무'}${I(checksOpen[x.id] ? 'ChevronUp' : 'ChevronDown', 12)}</button><${TeamMeetChip} x=${x} busy=${busy} onPatch=${onPatch} /></span></div>
   <div class="tb-assign-btns" role="group" aria-label="담당 정하기">${[...names.map(n => [n, n])].map(([v, l]) => html`<button type="button" key=${v} class=${cx('tb-abtn', teamOn(x.assignee, v) && 'on')} aria-pressed=${teamOn(x.assignee, v)} disabled=${busy} title=${teamOn(x.assignee, v) ? '한 번 더 누르면 빼기' : v === '모두' ? '셋 다 배정' : `${l} 추가 (여러 명 선택 가능)`} onClick=${() => assign(x, v)}>${l}</button>`)}</div>
   ${checksOpen[x.id] && html`<div class="tb-arow-checks"><${Checklist} item=${x} editable=${true} busy=${busy} onAct=${onChecklist} compact=${true} /></div>`}
  </div>`; })}${stab === 'done' && list.length > doneMore ? html`<button type="button" class="dv-more tb-done-more" onClick=${() => setDoneMore(m => m + 30)}>이전 완료 더 보기 (${list.length - doneMore}건)</button>` : ''}</div><//>`}<//>`}
 </section>`;
}

// ───────── 미팅 기록(12-14) ─────────
// 사용자 '업무 리스트 옆에 미팅 기록 탭 · 메모처럼 적은 걸 잘 볼 수 있게 정리': 메모하던 표기 그대로 적으면
//   - 항목(• ○ ㅇ * 1. 도) / 들여쓰기 = 아래 항목 / -> 할 일(→ => —> 도) / —— = 구분선 / 글머리 없는 줄(이름 · 제목) 바로 아래 줄 = 그 묶음
// 프로젝트 카드 · 순서 · 사람별 할 일로 나눠 보여 준다. 글은 원문 그대로 저장하고 보여 줄 때만 풀어 읽는다(읽는 규칙을 바꿔도 예전 기록이 그대로 남게).
// 저장: mnotes 컬렉션(board 'C') — 규칙의 일반 줄(match /{col}/{id})에 따라 디자인팀 셋만 읽고 쓴다. A·B 사람은 못 읽는다(cView는 items · comments · avatars만).
const MN_MAX = 12000, MN_TITLE_MAX = 60, MN_STRIP = 8;
const MN_HR_RE = /^\s*(?:[-—–─━ㅡ_=~*]\s*){2,}$|^\s*[—─━]\s*$/;
const MN_ARROW_RE = /^(?:-{1,2}>|[—–]>|=>|[→⇒➜➔➡▶▷]|>(?=\s))\s*/;
const MN_SUB_RE = /^[ㄴ└↳]\s+/;
const MN_NUM_RE = /^(\d{1,2})[.)]\s+/;
const MN_DOT_RE = /^(?:[-–](?:\s+|$|(?=[^\s\d>\-–]))|[•∙◦▪▫‣·○●◎■□◆◇]\s*|[*ㅇ]\s+)/;
const MN_HEAD_RE = /^#{1,4}\s+/;
// 같은 들여쓰기에서 아래로 들어가는 순서: 글머리 없는 줄 → 글머리(- · 1.) → 화살표(-> · ㄴ).
const MN_RANK = {text: 0, num: 1, dot: 1, sub: 2, arrow: 2};
function mnLines(body) {
 return String(body || '').replace(/\r\n?/g, '\n').split('\n').map(raw => {
  if (!raw.trim()) return {t: 'blank'};
  if (MN_HR_RE.test(raw)) return {t: 'hr'};
  let ind = 0; for (const ch of raw) { if (ch === '\t') ind += 4; else if (ch === ' ' || ch === '\u00a0') ind += 1; else if (ch === '\u3000') ind += 2; else break; }
  const s = raw.trim(); let m;
  if ((m = s.match(MN_ARROW_RE))) return {t: 'item', ind, mk: 'arrow', text: s.slice(m[0].length).trim()};
  if ((m = s.match(MN_SUB_RE))) return {t: 'item', ind, mk: 'sub', text: s.slice(m[0].length).trim()};
  if ((m = s.match(MN_NUM_RE))) return {t: 'item', ind, mk: 'num', n: m[1], text: s.slice(m[0].length).trim()};
  if ((m = s.match(MN_DOT_RE))) return {t: 'item', ind, mk: 'dot', text: s.slice(m[0].length).trim()};
  if ((m = s.match(MN_HEAD_RE))) return {t: 'item', ind, mk: 'text', text: s.slice(m[0].length).trim()};
  return {t: 'item', ind, mk: 'text', text: s};
 });
}
// 구분선으로 나눈 구역마다 나무로 만든다. 더 들여쓴 줄은 바로 위 줄의 아래, 같은 들여쓰기면 MN_RANK 순서로 아래.
// 빈 줄을 띄우면 같은 들여쓰기의 묶음은 끊긴다(이미 같은 표기의 줄을 받고 있던 묶음은 이어 준다 — 사람 아래 -> 줄 사이를 띄운 경우).
function mnTree(body) {
 const secs = [[]]; let stack = [], gap = false;
 for (const l of mnLines(body)) {
  if (l.t === 'blank') { gap = true; continue; }
  if (l.t === 'hr') { if (secs[secs.length - 1].length) secs.push([]); stack = []; gap = false; continue; }
  if (!l.text) continue;
  const node = {mk: l.mk, n: l.n || '', text: l.text, ind: l.ind, kids: []};
  while (stack.length) {
   const top = stack[stack.length - 1], last = top.kids[top.kids.length - 1];
   if (l.ind > top.ind) break;
   if (l.ind === top.ind && MN_RANK[l.mk] > MN_RANK[top.mk] && (!gap || (last && last.ind === l.ind && last.mk === l.mk))) break;
   stack.pop();
  }
  (stack.length ? stack[stack.length - 1].kids : secs[secs.length - 1]).push(node);
  stack.push(node); gap = false;
 }
 return secs.filter(s => s.length);
}
// 묶음 제목이 팀 사람인지: '승연팀장' · '은지' · '강승연 팀장' → 자리 이름(사진 · 이름 색에 쓴다). 아니면 ''.
const MN_ROLE_RE = /^(?:팀장|파트장|실장|부대표|대표|이사|매니저|디자이너|선임|책임|프로|님|씨|쌤)*$/;
function mnSeat(title) {
 const t = String(title || '').replace(/[\s:：]+/g, ''); if (!t || t.length > 12) return '';
 const names = teamNames();
 for (const n of names) for (const base of [n, n.slice(1)]) if (base.length >= 2 && t.startsWith(base) && MN_ROLE_RE.test(t.slice(base.length))) return n;
 for (const n of names) { const r = TEAM_ROLES[n]; if (r && (t === r || t === r + '님')) return n; }
 return '';
}
// 맨 위 묶음을 보여 줄 모양으로 나눈다: cards(프로젝트 카드) · people(사람별 할 일) · steps(순서) · head(큰 제목 + 그 아래 묶음) · list(낱줄) · text(문장).
// hasSeat = 이 기록에 팀 사람 묶음이 있음 → 같은 모양(글머리 없는 짧은 제목 + -> 줄만)의 다른 이름(보드에 없는 사람)도 사람으로 본다.
const MN_ORDER_RE = /순서|우선\s?순위|순위|로드맵|단계|스텝|step/i;
function mnBlocks(roots, hasSeat) {
 const out = [];
 const push = (type, node) => { const p = out[out.length - 1]; if (p && p.type === type && type !== 'steps' && type !== 'head') p.nodes.push(node); else out.push({type, nodes: [node]}); };
 for (const r of roots) {
  if (!r.kids.length) { push(r.mk === 'text' ? 'text' : 'list', r); continue; }
  const arrows = r.kids.every(k => k.mk === 'arrow');
  if (mnSeat(r.text) || (hasSeat && r.mk === 'text' && arrows && r.text.replace(/\s/g, '').length <= 8)) push('people', r);
  // 글머리 줄 바로 아래(같은 들여쓰기)에 -> · ㄴ 만 붙은 것은 묶음이 아니라 그 줄의 덧붙임 → 낱줄 목록에 그대로 둔다(들여써야 카드).
  else if (r.mk !== 'text' && r.kids.every(k => k.ind === r.ind)) push('list', r);
  else if (MN_ORDER_RE.test(r.text) || r.kids.every(k => k.mk === 'num')) push('steps', r);
  else if (r.mk === 'text' && !arrows && r.kids.some(k => k.kids.length)) push('head', r);
  else push('cards', r);
 }
 return out;
}
// 카드 제목과 이름이 겹치는 남은 업무(제목의 낱말이 모두 업무 제목에 들어 있을 때) → 카드 아래에서 바로 열 수 있게.
const mnNorm = s => String(s || '').toLowerCase().replace(/[^0-9a-z가-힣]+/g, '');
function mnTasks(title, tasks) {
 const toks = String(title || '').toLowerCase().split(/[^0-9a-z가-힣]+/).filter(t => t.length >= 2);
 if (!toks.length) return [];
 return (tasks || []).filter(x => { const k = mnNorm(x.title); return toks.every(t => k.includes(t)); });
}
// 줄 안 꾸밈: [태그] · "인용" · -> (→) · // · 70% · 상태 말(… 필요 = 할 일, …중 = 하는 중, 완료). 색은 글자색만(바탕 없음).
// 1 = 그대로 둘 말(불필요 · 미완료), 2 = 태그, 3 = 인용, 4 = 화살표, 5 = //, 6 = %, 7 = 필요, 8 = …중, 9 = 완료. (옛 사파리도 읽게 뒤보기(lookbehind)는 쓰지 않는다.)
const MN_INLINE_RE = /(불필요[가-힣]*|미완료[가-힣]*)|\[([^\[\]\n]{1,24})\]|("[^"\n]{1,80}"|“[^”\n]{1,80}”)|(\s*(?:-{1,2}>|[—–]>|=>|[→⇒➜➔➡])\s*)|(\s*\/\/\s*)|(\d{1,3}(?:\.\d+)?\s?%)|((?:[가-힣A-Za-z0-9]{1,12} )?필요(?:함|해요|합니다)?(?![가-힣])(?!\s?없)(?!\s?시(?![가-힣])))|((?:진행|반영|작업|수정|검토|확인|제작|개발|조정|논의|협의|대기|고민|준비|정리)\s?중(?![가-힣]))|(완료(?:함|됨|했음|했어요|했습니다)?(?![가-힣])(?!\s*(?:목표|예정|전|후|까지|시|하면|되면|해야|필요|요청|기준)))/g;
function mnInline(text) {
 const out = []; let k = 0;
 String(text || '').split(TEAM_URL_RE).forEach((part, i) => {
  if (i % 2) { out.push(html`<a key=${'u' + k++} href=${safeLink(part)} target="_blank" rel="noreferrer">${part}</a>`); return; }
  let last = 0, m; MN_INLINE_RE.lastIndex = 0;
  while ((m = MN_INLINE_RE.exec(part))) {
   if (!m[0]) { MN_INLINE_RE.lastIndex++; continue; }
   if (m.index > last) out.push(part.slice(last, m.index));
   last = m.index + m[0].length;
   if (m[1]) out.push(m[1]);
   else if (m[2] !== undefined) out.push(m[2].trim() ? html`<span key=${'t' + k++} class="mn-tag">${m[2].trim()}</span>` : m[0]);
   else if (m[3]) out.push(html`<span key=${'q' + k++} class="mn-q">${m[3]}</span>`);
   else if (m[4]) out.push(html`<span key=${'a' + k++} class="mn-arr">→</span>`);
   else if (m[5]) out.push(html`<span key=${'s' + k++} class="mn-sl">//</span>`);
   else if (m[6]) out.push(html`<b key=${'p' + k++} class="mn-pct">${m[6].replace(/\s/g, '')}</b>`);
   else if (m[7]) out.push(html`<span key=${'n' + k++} class="mn-st need">${m[7]}</span>`);
   else if (m[8]) out.push(html`<span key=${'d' + k++} class="mn-st doing">${m[8]}</span>`);
   else if (m[9]) out.push(html`<span key=${'c' + k++} class="mn-st done">${m[9]}</span>`);
  }
  if (last < part.length) out.push(part.slice(last));
 });
 return out;
}
function MnItems({nodes, sub = false, cls = ''}) {
 return html`<ul class=${cx('mn-items', sub && 'sub', cls)}>${nodes.map((n, i) => html`<li key=${i} class=${'mk-' + n.mk}>${n.mk === 'arrow' ? html`<span class="mn-mk" aria-hidden="true">${I('ArrowRight', 13)}</span>` : n.mk === 'sub' ? html`<span class="mn-mk" aria-hidden="true">${I('CornerDownRight', 12)}</span>` : n.mk === 'num' ? html`<span class="mn-mk num">${n.n}.</span>` : n.mk === 'dot' ? html`<span class="mn-mk" aria-hidden="true"><i></i></span>` : null}<div class="mn-it"><span class="mn-tx">${mnInline(n.text)}</span>${n.kids.length > 0 && html`<${MnItems} nodes=${n.kids} sub=${true} />`}</div></li>`)}</ul>`;
}
function MnCard({node, tasks, onOpen, linkOff}) {
 const links = mnTasks(node.text, tasks);
 return html`<article class="mn-card"><header class="mn-card-h"><strong>${mnInline(node.text)}</strong></header><${MnItems} nodes=${node.kids} />${links.length > 0 && html`<footer class="mn-links">${links.slice(0, 2).map(x => linkOff || !onOpen ? html`<span key=${x.id} class="mn-link">${I('ArrowUpRight', 12)}<span>${x.title}</span></span>` : html`<button type="button" key=${x.id} class="mn-link" title="이 업무 열기" onClick=${() => onOpen(x.id)}>${I('ArrowUpRight', 12)}<span>${x.title}</span></button>`)}${links.length > 2 && html`<small>외 ${links.length - 2}건</small>`}</footer>`}</article>`;
}
function MnBlocks({roots, hasSeat, tasks, onOpen, linkOff}) {
 const blocks = mnBlocks(roots, hasSeat);
 return blocks.map((b, i) => {
  if (b.type === 'cards') return html`<div class="mn-grid" key=${i}>${b.nodes.map((r, j) => html`<${MnCard} key=${j} node=${r} tasks=${tasks} onOpen=${onOpen} linkOff=${linkOff} />`)}</div>`;
  if (b.type === 'people') return html`<div class="mn-people" key=${i}>${b.nodes.map((r, j) => { const seat = mnSeat(r.text); return html`<div class="mn-prow" key=${j}><div class="mn-pwho">${seat ? html`<${Av} name=${seat} mini=${true} />` : html`<span class="avatar mini mn-anon">${r.text.trim().slice(0, 1)}</span>`}<strong>${r.text}</strong></div><${MnItems} nodes=${r.kids} /></div>`; })}</div>`;
  if (b.type === 'steps') { const r = b.nodes[0]; return html`<div class=${cx('mn-steps', r.kids.some(k => k.kids.length > 0) && 'col')} key=${i}><strong class="mn-steps-t">${r.text}</strong><ol>${r.kids.map((k, j) => html`<li key=${j}><b>${k.mk === 'num' ? k.n : j + 1}</b><div class="mn-it"><span class="mn-tx">${mnInline(k.text)}</span>${k.kids.length > 0 && html`<${MnItems} nodes=${k.kids} sub=${true} />`}</div></li>`)}</ol></div>`; }
  if (b.type === 'head') { const r = b.nodes[0]; return html`<section class="mn-sec" key=${i}><h4 class="mn-h">${mnInline(r.text)}</h4><${MnBlocks} roots=${r.kids} hasSeat=${hasSeat} tasks=${tasks} onOpen=${onOpen} linkOff=${linkOff} /></section>`; }
  if (b.type === 'list') return html`<${MnItems} key=${i} nodes=${b.nodes} cls="loose" />`;
  // 글머리 없는 짧은 줄은 제목처럼 굵게(뒤에 내용이 이어질 때만 — 구역의 맨 끝 줄 · 마침표로 끝나는 문장은 그대로).
  return html`<div class="mn-ps" key=${i}>${b.nodes.map((r, j) => html`<p key=${j} class=${cx('mn-p', r.text.length <= 24 && !/[.!?]$/.test(r.text) && !(i === blocks.length - 1 && j === b.nodes.length - 1) && 'short')}>${mnInline(r.text)}</p>`)}</div>`;
 });
}
function MnBody({body, tasks = [], onOpen = null, linkOff = false}) {
 const secs = useMemo(() => mnTree(body), [body]);
 const hasSeat = secs.some(s => s.some(r => r.kids.length > 0 && !!mnSeat(r.text)));
 return html`<div class="mn-body">${secs.map((roots, si) => html`<${Fragment} key=${si}>${si > 0 && html`<hr class="mn-hr" />`}<${MnBlocks} roots=${roots} hasSeat=${hasSeat} tasks=${tasks} onOpen=${onOpen} linkOff=${linkOff} /><//>`)}</div>`;
}
function normNote(d) {
 const day = DATE_RE.test(d.day || '') ? d.day : inSeoul(d.created_at || '') || today();
 return {id: d.id, day, title: String(d.title || '').slice(0, MN_TITLE_MAX), body: String(d.body || '').slice(0, MN_MAX), by: String(d.by || ''), by_name: String(d.by_name || ''), created_at: String(d.created_at || ''), updated_at: String(d.updated_at || d.created_at || ''), updated_by: String(d.updated_by || d.by || ''), updated_by_name: String(d.updated_by_name || d.by_name || '')};
}
const noteOrder = (a, b) => b.day.localeCompare(a.day) || b.created_at.localeCompare(a.created_at);
const mnStamp = n => n.updated_at || n.created_at || '';
const mnDay = d => (d.slice(0, 4) !== today().slice(0, 4) ? d.slice(2, 4) + '.' : '') + hpDay(d);
const mnWhen = iso => { const d = new Date(iso); if (isNaN(d)) return ''; return `${shortDate(seoulDate(d))} ${new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).format(d)}`; };
// 쓰던 글 임시 저장(이 기기 · 자리별 한 칸): 저장하지 않고 탭을 옮기거나 새로 고쳐도 이어 쓴다. id '' = 새 기록, 아니면 고치던 기록.
const mnDraftKey = seat => 'ps.mnDraft.' + (seat || 'x');
function mnLoadDraft(seat) { try { const d = JSON.parse(localStorage.getItem(mnDraftKey(seat)) || 'null'); return d && typeof d === 'object' && typeof d.body === 'string' ? {id: String(d.id || ''), day: DATE_RE.test(d.day || '') ? d.day : today(), title: String(d.title || '').slice(0, MN_TITLE_MAX), body: d.body.slice(0, MN_MAX)} : null; } catch { return null; } }
function mnStoreDraft(seat, d) { try { localStorage.setItem(mnDraftKey(seat), JSON.stringify({id: d.id, day: d.day, title: d.title, body: d.body, at: nowIso()})); } catch {} }
function mnDropDraft(seat, id) { try { const d = mnLoadDraft(seat); if (d && d.id === id) localStorage.removeItem(mnDraftKey(seat)); } catch {} }
function mnOpenDraft(seat, note) {
 const base = note ? {id: note.id, day: note.day, title: note.title, body: note.body} : {id: '', day: today(), title: '', body: ''};
 const d = mnLoadDraft(seat);
 if (d && d.id === base.id && (d.body.trim() || d.title.trim()) && (d.body !== base.body || d.title !== base.title || (note && d.day !== base.day))) return {...d, base, restored: true};
 return {...base, base, restored: false};
}
// 글 상자 도우미: 선택한 곳을 text로 바꾼다(되돌리기 Ctrl+Z가 살아 있게 execCommand 먼저, 안 되면 직접 바꾸고 input을 알린다).
function mnInsert(el, text) {
 let ok = false; try { ok = text === '' ? document.execCommand('delete') : document.execCommand('insertText', false, text); } catch {}
 if (!ok) { el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end'); el.dispatchEvent(new Event('input', {bubbles: true})); }
}
// Tab = 고른 줄 들여쓰기, Shift+Tab = 내어쓰기. 바뀐 게 없으면 false(이때 Shift+Tab은 원래대로 앞 칸으로 간다).
function mnIndentSel(el, out) {
 const v = el.value, s = el.selectionStart, e = el.selectionEnd;
 const ls = v.lastIndexOf('\n', s - 1) + 1; let le = v.indexOf('\n', e > s && v[e - 1] === '\n' ? e - 1 : e); if (le < 0) le = v.length;
 const lines = v.slice(ls, le).split('\n'), next = lines.map(l => out ? l.replace(/^(?:\t| {1,4})/, '') : (l.trim() || lines.length === 1 ? '\t' + l : l));
 const text = next.join('\n'); if (text === lines.join('\n')) return false;
 const d0 = next[0].length - lines[0].length, dAll = text.length - (le - ls);
 el.setSelectionRange(ls, le); mnInsert(el, text);
 const ns = Math.max(ls, s + d0); el.setSelectionRange(ns, s === e ? ns : Math.max(ns, e + dAll));
 return true;
}
// Enter 뒤(줄이 바뀐 직후): 윗줄의 들여쓰기 · 글머리(- · -> · 1.)를 이어 준다. 내용 없는 글머리에서 Enter면 한 단계 내어 쓰거나 글머리를 지운다.
// 키가 아니라 줄 바뀜 입력(insertLineBreak)을 보고 한다 — 한글은 글자를 조합하던 중에 Enter를 치는 일이 많아 키 이벤트로는 놓친다.
function mnContinue(el) {
 const v = el.value, p = el.selectionStart; if (p !== el.selectionEnd || p < 1 || v[p - 1] !== '\n') return;
 const ls = v.lastIndexOf('\n', p - 2) + 1, prev = v.slice(ls, p - 1);
 const m = prev.match(/^([ \t\u3000]*)(?:(-{1,2}>|[—–]>|=>|[→⇒➜➔➡▶▷]|[-–•∙◦▪▫‣·○●◎■□◆◇*ㅇ]|[ㄴ└↳]|\d{1,2}[.)])(?:[ \t]+|$))?/);
 const ind = m ? m[1] : '', mk = m && m[2] ? m[2] : '';
 if (!ind && !mk) return;
 if (mk && !prev.slice(m[0].length).trim()) { el.setSelectionRange(ls, p); mnInsert(el, ind ? ind.replace(/(?:\t| {1,4})$/, '') + mk + ' ' : ''); return; }
 const num = mk.match(/^(\d{1,2})([.)])$/);
 mnInsert(el, ind + (mk ? (num ? `${Number(num[1]) + 1}${num[2]}` : mk) + ' ' : ''));
}
const MN_PLACEHOLDER = '메모하던 그대로 적거나 붙여 넣으세요.\n\n- 프로젝트 이름\n    - 진행 상황 (Tab으로 들여쓰기)\n    - 회신 필요\n\n이후 순서\n- 다음에 할 것\n\n——\n\n이름\n-> 할 일';
function MnEditor({draft, onChange, onSave, onCancel, busy, seat, tasks}) {
 const ta = useRef(null), live = useRef(draft), closed = useRef(false);
 live.current = draft;
 const base = draft.base, dirty = draft.body !== base.body || draft.title !== base.title || draft.day !== base.day;
 const set = p => onChange({...live.current, ...p});
 const keep = () => { if (closed.current) return; const d = live.current, b = d.base; if (d.body !== b.body || d.title !== b.title || d.day !== b.day) mnStoreDraft(seat, d); else mnDropDraft(seat, d.id); };
 useEffect(() => { const h = setTimeout(keep, 400); return () => clearTimeout(h); }, [draft.body, draft.title, draft.day]);
 useEffect(() => () => keep(), []);
 // 미리 보기는 글을 멈춘 0.12초 뒤에 다시 그린다(긴 글에서도 타자가 밀리지 않게).
 const [pv, setPv] = useState(draft.body);
 useEffect(() => { const h = setTimeout(() => setPv(draft.body), 120); return () => clearTimeout(h); }, [draft.body]);
 useEffect(() => { if (ta.current && !draft.body) ta.current.focus(); }, []);
 const clean = s => String(s || '').replace(/\r\n?/g, '\n').replace(/[ \t\u3000]+$/gm, '').replace(/^\n+|\n+$/g, '');
 async function submit() {
  const body = clean(draft.body).slice(0, MN_MAX); if (!body.trim() || busy) return;
  if (!DATE_RE.test(draft.day || '')) { toast.error('날짜를 확인해 주세요.'); return; }
  closed.current = true;
  try { await onSave({id: draft.id, day: draft.day, title: draft.title.trim().slice(0, MN_TITLE_MAX), body}); } catch { closed.current = false; }
 }
 const cancel = () => { if (dirty && !confirm('쓰던 내용을 버릴까요?')) return; closed.current = true; onCancel(dirty); };
 const reset = () => { mnDropDraft(seat, draft.id); onChange({...base, base, restored: false}); };
 const onKey = e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); submit(); return; }
  if (e.key !== 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
  const el = e.target, out = e.shiftKey;
  // 한글 조합 중의 Tab: 칸이 넘어가지 않게 막고, 조합이 끝난 바로 뒤에 들여쓴다.
  if (e.isComposing || e.keyCode === 229) { e.preventDefault(); setTimeout(() => { if (el.isConnected) mnIndentSel(el, out); }, 30); return; }
  if (mnIndentSel(el, out) || !out) e.preventDefault();
 };
 const onInput = e => { if (e.inputType === 'insertLineBreak' || e.inputType === 'insertParagraph' || (e.inputType === 'insertText' && e.data === '\n')) mnContinue(e.target); set({body: e.target.value}); };
 return html`<div class="mn-edit">
  <div class="mn-edit-top"><input type="date" aria-label="미팅 날짜" value=${draft.day} max="2099-12-31" onInput=${e => set({day: e.target.value})} /><input type="text" aria-label="제목" maxLength=${MN_TITLE_MAX} placeholder="제목 (선택) · 예: 주간 디자인 미팅" value=${draft.title} onInput=${e => set({title: e.target.value})} /></div>
  ${draft.restored && html`<p class="mn-note">${I('History', 13)}<span>저장하지 않고 닫았던 글을 이어서 불러왔어요.</span><button type="button" class="text-button" onClick=${reset}>${draft.id ? '저장된 글로 되돌리기' : '비우고 새로 쓰기'}</button></p>`}
  <div class="mn-edit-cols">
   <div class="mn-col"><span class="mn-col-t">적기</span><textarea ref=${ta} aria-label="미팅 기록 내용" maxLength=${MN_MAX} spellcheck=${false} placeholder=${MN_PLACEHOLDER} value=${draft.body} onInput=${onInput} onKeyDown=${onKey}></textarea></div>
   <div class="mn-col"><span class="mn-col-t">이렇게 보여요</span><div class="mn-pv">${pv.trim() ? html`<${MnBody} body=${pv} tasks=${tasks} linkOff=${true} />` : html`<p class="mn-pv-empty">적는 대로 여기에 정리돼요.</p>`}</div></div>
  </div>
  <div class="mn-edit-foot"><p class="mn-hint"><span><code>- 항목</code></span><span><code>Tab</code> 들여쓰면 아래 항목</span><span><code>-> 할 일</code></span><span><code>——</code> 구분선</span><span><code>[태그]</code></span></p>${draft.body.length > MN_MAX * 0.8 && html`<span class=${cx('mn-count', draft.body.length >= MN_MAX && 'full')}>${draft.body.length.toLocaleString()} / ${MN_MAX.toLocaleString()}자</span>`}<div class="mn-edit-btns"><button type="button" class="secondary-button" onClick=${cancel}>취소</button><button type="button" class="primary-button" disabled=${!draft.body.trim() || busy} onClick=${submit}>${draft.id ? '고친 내용 저장' : '저장'}</button></div></div>
 </div>`;
}
// 미팅 기록 탭 본문. kit = {list(날짜 최신순), err, onSave(d) → id, onDelete(n) → bool}. edit/onEdit = 쓰는 중인 글(탭을 옮겨도 남게 업무 리스트 카드가 들고 있다).
// 고치기 · 지우기는 쓴 사람과 이현성만. fresh(n) = 내가 마지막으로 본 뒤 다른 사람이 쓰거나 고친 기록.
function TeamNotes({kit, tasks, onOpen, me, isAdmin, busy, edit, onEdit, fresh}) {
 const list = kit.list, seat = me ? me.id : '';
 const [selId, setSelId] = useState(''), [raw, setRaw] = useState(false), [all, setAll] = useState(false), [viewed, setViewed] = useState({});
 const cur = list.find(n => n.id === selId) || list[0] || null, curId = cur ? cur.id : '';
 // 칩의 점은 이번에 열어 본 기록에서는 지운다(탭의 점은 탭을 여는 순간 사라진다).
 useEffect(() => { if (curId && !edit) setViewed(v => v[curId] ? v : {...v, [curId]: true}); }, [curId, !!edit]);
 const mine = n => !!n && (isAdmin || (!!seat && n.by === seat));
 async function save(d) { const id = await kit.onSave(d); mnDropDraft(seat, d.id); onEdit(null); setRaw(false); setSelId(id || d.id); }
 const cancel = dirty => { if (dirty) mnDropDraft(seat, edit.id); onEdit(null); };
 async function remove(n) { if (await kit.onDelete(n)) setSelId(''); }
 async function copy(n) { try { await navigator.clipboard.writeText(n.body); toast.success('미팅 기록 원문을 복사했어요.'); } catch { setRaw(true); toast.error('복사하지 못했어요. 원문에서 직접 복사해 주세요.'); } }
 if (edit) return html`<div class="mn-pane" role="tabpanel" aria-label="미팅 기록"><${MnEditor} key=${edit.id || 'new'} draft=${edit} onChange=${onEdit} onSave=${save} onCancel=${cancel} busy=${busy} seat=${seat} tasks=${tasks} /></div>`;
 if (kit.err) return html`<div class="mn-pane" role="tabpanel" aria-label="미팅 기록"><p class="tb-none pad">미팅 기록을 불러오지 못했어요.${kit.err === 'rules' ? ' Firebase 규칙에서 이 계정이 C 보드 문서를 읽을 수 있는지 확인해 주세요.' : ' 잠시 뒤 새로 고쳐 주세요.'}</p></div>`;
 if (!cur) return html`<div class="mn-pane" role="tabpanel" aria-label="미팅 기록"><div class="mn-empty">${I('NotebookPen', 24)}<strong>아직 미팅 기록이 없어요</strong><p>미팅 때 메모하던 그대로 적거나 붙여 넣으면 프로젝트별 · 사람별로 정리해서 보여 줘요.</p><button type="button" class="tb-import-btn" onClick=${() => onEdit(mnOpenDraft(seat, null))}>${I('Plus', 15)}미팅 기록 쓰기</button></div></div>`;
 // 날짜 칩은 최신 8개(좁은 화면 4개)까지, 나머지는 '이전 기록'으로 펼친다.
 const cap = typeof matchMedia === 'function' && matchMedia('(max-width:640px)').matches ? 4 : MN_STRIP;
 const shown = all || list.length <= cap + 1 ? list : list.slice(0, cap), edited = cur.updated_at && cur.created_at && Date.parse(cur.updated_at) - Date.parse(cur.created_at) > 60000;
 return html`<div class="mn-pane" role="tabpanel" aria-label="미팅 기록">
  ${list.length > 1 && html`<div class="mn-strip" role="group" aria-label="미팅 기록 고르기">${shown.map(n => html`<button type="button" key=${n.id} class=${cx('mn-chip', n.id === cur.id && 'on')} aria-pressed=${n.id === cur.id} onClick=${() => { setSelId(n.id); setRaw(false); }}><b>${mnDay(n.day)}</b>${n.title && html`<span>${n.title}</span>`}${fresh && fresh(n) && !viewed[n.id] && n.id !== cur.id && html`<i class="mn-new" title="새로 올라온 기록"></i>`}</button>`)}${shown.length < list.length && html`<button type="button" class="mn-chip more" onClick=${() => setAll(true)}>이전 기록 ${list.length - shown.length}개</button>`}</div>`}
  <article class="mn-doc">
   <header class="mn-doc-h"><div class="mn-doc-t"><h3><strong>${mnDay(cur.day)}</strong>${cur.day === today() && html`<em>오늘</em>`}${cur.title && html`<span>${cur.title}</span>`}</h3><small>${cur.by_name || '알 수 없음'} · ${mnWhen(cur.created_at)} 작성${edited ? ` · ${mnWhen(cur.updated_at)} ${cur.updated_by_name && cur.updated_by_name !== cur.by_name ? cur.updated_by_name + ' ' : ''}수정` : ''}</small></div>
    <div class="mn-doc-act"><button type="button" class=${cx('tb-abtn', raw && 'on')} aria-pressed=${raw} title="적은 그대로 보기" onClick=${() => setRaw(v => !v)}>원문</button><button type="button" class="tb-abtn" onClick=${() => copy(cur)}>${I('Copy', 13)}복사</button>${mine(cur) && html`<${Fragment}><button type="button" class="tb-abtn" disabled=${busy} onClick=${() => onEdit(mnOpenDraft(seat, cur))}>${I('Pencil', 13)}고치기</button><button type="button" class="tb-abtn del" disabled=${busy} onClick=${() => remove(cur)}>${I('Trash2', 13)}지우기</button><//>`}</div>
   </header>
   ${raw ? html`<pre class="mn-raw">${cur.body}</pre>` : html`<${MnBody} body=${cur.body} tasks=${tasks} onOpen=${onOpen} />`}
  </article>
 </div>`;
}

// 타임라인(간트): 시작일~마감을 막대로 그린다. 막대 안 채움은 진행률만큼 온 날까지라서, 채움 끝이 오늘 선보다 왼쪽이면 늦어지는 중.
// 시작일: start_on → 없으면 진행 중이 된 날(업무 기록) → 등록일. 예정인데 착수일이 없거나 마감이 없으면 그릴 수 없어 아래에 따로 모은다.
const teamDayNum = d => Math.round(Date.parse(d + 'T12:00:00Z') / 864e5);
const teamWeekday = d => new Date(d + 'T12:00:00Z').getUTCDay();
function teamStartOf(x) {
 if (x.start_on) return x.start_on;
 if (x.status === 'todo') return '';
 const h = (x.history || []).find(e => e.kind === 'status' && e.to === statuses.doing), at = h ? h.at : x.created_at;
 const d = at ? seoulDate(new Date(at)) : '';
 return DATE_RE.test(d) ? d : '';
}
// 작업일(11-05, 최종 완료): 주말(토 · 일)을 뺀 날 수(시작일 · 끝날 포함). 공휴일은 몰라서 사람이 고쳐서 확정한다.
const teamWorkdays = (a, b) => { if (!DATE_RE.test(a || '') || !DATE_RE.test(b || '')) return 0; const s0 = teamDayNum(a), e0 = teamDayNum(b); let n = 0; for (let d = s0; d <= e0 && d - s0 < 2000; d++) { const w = new Date(d * 864e5).getUTCDay(); if (w !== 0 && w !== 6) n++; } return n; };
// 최종 완료 기록의 기준 날짜(11-05, 사용자 '프로젝트 생성일도 · 시작일은 실제로 진행 중으로 바꾼 날 기준'):
// 생성일 = 업무를 만든 날(고정), 진행 중으로 바꾼 날 = 업무 기록에서 처음 '진행 중'이 된 날(없으면 업무 시작일 → 생성일).
const teamMadeDay = x => { const d = x.created_at ? seoulDate(new Date(x.created_at)) : ''; return DATE_RE.test(d) ? d : ''; };
const teamDoingDay = x => { const h = (x.history || []).filter(e => e.kind === 'status' && e.to === statuses.doing && e.at).sort((a, b) => a.at.localeCompare(b.at))[0], d = h ? seoulDate(new Date(h.at)) : ''; return DATE_RE.test(d) ? d : ''; };
const teamWorkStart = x => teamDoingDay(x) || x.start_on || teamMadeDay(x);
const fmtDays = n => `${Number(n) % 1 ? Number(n).toFixed(1) : Number(n)}일`;
// 보드 공용: groups = [{key, label, name(사진용) | icon, match(x), hideEmpty}], coText(x) = 공동 담당 안내(없으면 ''), whoText(x) = 담당 표시.
function Timeline({items, groups: groupDefs, coText, whoText = x => teamWho(x.assignee), onOpen, onPatch, busy}) {
 const [range, setRangeState] = useState(() => { try { return localStorage.getItem('ps.teamTlRange') === '28' ? 28 : 14; } catch { return 14; } });
 const setRange = v => { setRangeState(v); try { localStorage.setItem('ps.teamTlRange', String(v)); } catch {} };
 const [offset, setOffset] = useState(0), [showShort, setShowShort] = useState(false), [drag, setDrag] = useState(null);
 const justDragged = useRef(false);
 const N = range, t = today(), base = offsetDate(mondayOf(t), offset * 7), last = offsetDate(base, N - 1), b0 = teamDayNum(base), tIdx = teamDayNum(t) - b0, nowPos = tIdx + 0.5;
 const days = Array.from({length: N}, (_, i) => offsetDate(base, i));
 const P = v => `${(v / N * 100).toFixed(3)}%`;
 const mine = x => groupDefs.some(g => g.match(x));
 const bars = [], missing = []; let short = 0, outside = 0;
 for (const x of items) {
  if (x.status === 'done' || !mine(x)) continue;
  const s = teamStartOf(x);
  if (!s || !x.due) { missing.push(x); continue; }
  const ei = teamDayNum(x.due) - b0, si = Math.min(teamDayNum(s) - b0, ei), len = ei - si + 1, late = teamLate(x);
  if (!showShort && len < 3 && !late) { short++; continue; }
  if ((late ? Math.max(ei, tIdx) : ei) < 0 || si > N - 1) { outside++; continue; }
  bars.push({x, s, si, ei, len, late});
 }
 const groups = groupDefs.map(g => ({...g, list: bars.filter(b => g.match(b.x)).sort((a, b) => a.si - b.si || a.ei - b.ei)})).filter(g => !(g.hideEmpty && !g.list.length));
 const geo = b => {
  const {x, si, ei, len, late} = b, L = Math.max(si, 0), R = Math.min(ei + 1, N), prog = x.progress || 0, fillAt = si + prog / 100 * len;
  const fill = R > L ? Math.min(Math.max((fillAt - L) / (R - L), 0), 1) * 100 : 0;
  const risk = !late && x.status !== 'hold' && nowPos > si && nowPos < ei + 1 && nowPos - fillAt >= 1;
  // 급함: 중요도 급함·아주급함이거나 마감이 오늘·내일(보류 제외). 빨강 계열로 표시하고, 마감 지남은 더 진한 빨강 + 점선.
  const soon = !late && teamDayNum(x.due) - teamDayNum(t) <= 1, pri = x.priority === 'urgent' || x.priority === 'critical', hot = !late && x.status !== 'hold' && (pri || soon);
  const meta = [late ? [`마감 ${teamDayNum(t) - teamDayNum(x.due)}일 지남`, x.status === 'hold' ? '' : 'tl-red'] : [dDay(x.due).label, soon ? 'tl-red' : ''], [x.status === 'hold' ? '보류' : x.status === 'todo' && !prog ? '예정' : `${prog}%`, ''], ...(pri ? [[taskPriorities[x.priority], 'tl-red']] : []), ...(risk ? [[x.status === 'todo' ? '착수 지남' : '지연 위험', 'tl-amber']] : [])];
  return {L, R, fill, extL: late ? Math.max(ei + 1, 0) : 0, extR: late ? Math.min(tIdx + 1, N) : 0, tone: late ? (x.status === 'hold' ? '' : 'late') : hot ? 'hot' : risk ? 'risk' : '', meta, clipL: si < 0, clipR: ei + 1 > N};
 };
 const metaOf = g => g.meta.map(([m, c], i) => html`${i ? ' · ' : ''}<span class=${c}>${m}</span>`);
 const coOf = x => { const ct = coText ? coText(x) : ''; return ct ? html`<span class="tl-co" title=${ct}>${I('Users', 12)}</span>` : ''; };
 const tipOf = b => `${b.x.title}\n${shortDate(b.s)} – ${shortDate(b.x.due)} (${b.len}일) · ${whoText(b.x)} · ${statuses[b.x.status]} ${b.x.progress || 0}%`;
 const fitIn = N === 14 ? 3 : 5, room = N === 14 ? 2 : 4;
 // 끌어서 일정 조정: 막대 가운데 = 시작일·마감 함께 이동, 왼쪽 끝 = 시작일, 오른쪽 끝 = 마감. 하루 단위로 맞춰진다.
 const dragDates = (b, mode, d) => { let s = b.s, e = b.x.due; if (mode === 'move') { s = offsetDate(s, d); e = offsetDate(e, d); } else if (mode === 'start') { s = offsetDate(s, d); if (s > e) s = e; } else { e = offsetDate(e, d); if (e < s) e = s; } return {s, e}; };
 const dragBar = (b, mode, d) => { const {s, e} = dragDates(b, mode, d), si = teamDayNum(s) - b0, ei = teamDayNum(e) - b0; return {...b, s, si, ei, len: ei - si + 1, late: e < t, x: {...b.x, due: e}}; };
 const startDrag = (ev, b) => {
  if (ev.button !== 0 || !onPatch || busy) return;
  const laneEl = ev.currentTarget.closest('.tl-lane'), edge = ev.target.closest && ev.target.closest('[data-edge]');
  if (!laneEl) return;
  const r = {id: b.x.id, b, mode: edge ? edge.dataset.edge : 'move', x0: ev.clientX, px: laneEl.getBoundingClientRect().width / N, moved: false, shown: false, d: 0};
  const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', cancel); document.body.classList.remove('tl-dragging', 'tl-resizing'); };
  const move = e => {
   const dx = e.clientX - r.x0;
   if (!r.moved && Math.abs(dx) < 4) return;
   if (!r.moved) { r.moved = true; document.body.classList.add('tl-dragging'); if (r.mode !== 'move') document.body.classList.add('tl-resizing'); }
   let d = Math.round(dx / r.px);
   if (r.mode === 'move') d = Math.max(-r.b.ei, Math.min(N - 1 - r.b.si, d));
   if (d !== r.d || !r.shown) { r.d = d; r.shown = true; setDrag({id: r.id, mode: r.mode, d}); }
  };
  const up = async () => {
   stop();
   if (!r.moved) return;
   justDragged.current = true; setTimeout(() => { justDragged.current = false; }, 0);
   if (!r.d) { setDrag(null); return; }
   const {s, e} = dragDates(r.b, r.mode, r.d);
   const fields = r.mode === 'move' ? {start_on: s, due: e} : r.mode === 'start' ? {start_on: s} : {due: e};
   const text = r.mode === 'move' ? `일정 이동 ${shortDate(s)} – ${shortDate(e)}` : r.mode === 'start' ? `${r.b.x.status === 'todo' ? '착수 예정' : '시작일'} ${shortDate(s)}` : `마감 ${shortDate(e)}`;
   try { await onPatch(r.b.x, fields, text); } catch {} finally { setDrag(null); }
  };
  const cancel = () => { stop(); setDrag(null); };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', cancel);
 };
 const lane = orig => {
  const dg = drag && drag.id === orig.x.id ? drag : null, b = dg ? dragBar(orig, dg.mode, dg.d) : orig;
  const g = geo(b), x = b.x, inside = g.R - g.L >= fitIn, end = Math.max(g.R, g.extR), startVis = g.R > g.L ? g.L : g.extL, outRight = N - end >= room;
  const open = () => { if (justDragged.current) { justDragged.current = false; return; } onOpen(x.id); };
  const canDrag = !!onPatch;
  return html`<div class="tl-lane" key=${x.id}>
   ${g.R > g.L && html`<button type="button" class=${cx('tl-bar', 'tl-' + x.status, g.tone && 'tl-' + g.tone, dg && 'dragging', canDrag && 'can-drag')} style=${`left:${P(g.L)};width:${P(g.R - g.L)}`} title=${dg ? '' : tipOf(b) + (canDrag ? '\n끌어서 일정 이동 · 양 끝을 끌어 시작일·마감 조정' : '')} onClick=${open} onPointerDown=${e => startDrag(e, orig)}>${canDrag && !g.clipL && html`<i class="tl-h l" data-edge="start"></i>`}${g.fill > 0 && html`<i class="tl-fill" style=${`width:${g.fill.toFixed(1)}%`}></i>`}${inside && html`<span class="tl-t">${g.clipL && html`<em>‹ ${shortDate(b.s)}</em>`}${coOf(x)}${x.title}</span>`}${inside && !outRight && !dg && html`<span class="tl-r">${metaOf(g)}${g.clipR && html`<em> ${shortDate(x.due)} ›</em>`}</span>`}${canDrag && !g.clipR && html`<i class="tl-h r" data-edge="end"></i>`}</button>`}
   ${g.extR > g.extL && html`<span class=${cx('tl-ext', x.status === 'hold' && 'hold')} style=${`left:${P(g.extL)};width:${P(g.extR - g.extL)}`}></span>`}
   ${dg ? html`<span class="tl-drag-tip" style=${outRight ? `left:calc(${P(end)} + 6px)` : `right:calc(${P(N - startVis)} + 6px)`}>${shortDate(b.s)} – ${shortDate(x.due)} · ${b.len}일</span>` : outRight ? html`<button type="button" class="tl-out" style=${`left:${P(end)}`} title=${tipOf(b)} onClick=${open}>${!inside && html`<b>${coOf(x)}${x.title}</b> · `}${metaOf(g)}</button>` : !inside && html`<button type="button" class="tl-out left" style=${`right:${P(N - startVis)}`} title=${tipOf(b)} onClick=${open}><b>${coOf(x)}${x.title}</b> · ${metaOf(g)}</button>`}
  </div>`;
 };
 const mrow = b => {
  const g = geo(b), x = b.x;
  return html`<button type="button" class=${cx('tl-mrow', 'tl-' + x.status, g.tone && 'tl-' + g.tone)} key=${x.id} onClick=${() => onOpen(x.id)}>
   <span class="tl-mtop"><strong>${coOf(x)}${x.title}</strong><small>${metaOf(g)}</small></span>
   <span class="tl-mtrack">${g.R > g.L && html`<i class="tl-mbar" style=${`left:${P(g.L)};width:${P(g.R - g.L)}`}><b style=${`width:${g.fill.toFixed(1)}%`}></b></i>`}${g.extR > g.extL && html`<i class="tl-mext" style=${`left:${P(g.extL)};width:${P(g.extR - g.extL)}`}></i>`}${tIdx >= 0 && tIdx < N && html`<i class="tl-mnow" style=${`left:${P(nowPos)}`}></i>`}</span>
   <span class="tl-mdates">${shortDate(b.s)} – ${shortDate(x.due)} · ${b.len}일</span>
  </button>`;
 };
 const whoOf = g => html`<div class="tl-who">${g.name ? html`<${Av} name=${g.name} mini=${true} />` : g.icon ? html`<span class="avatar mini tl-gicon">${I(g.icon, 14)}</span>` : html`<span class="avatar mini ghost">?</span>`}<span><strong>${g.label}</strong><small>${g.list.length}건</small></span></div>`;
 const md = d => `${Number(d.slice(5, 7))}월 ${Number(d.slice(8))}일`;
 const label = `${md(base)} – ${last.slice(5, 7) === base.slice(5, 7) ? `${Number(last.slice(8))}일` : md(last)}`;
 const cols = `grid-template-columns:repeat(${N},minmax(0,1fr))`;
 const we = d => [0, 6].includes(teamWeekday(d));
 return html`<div class="tl">
  <div class="tl-tools">
   <div class="tl-nav"><button type="button" class="tl-navb" aria-label="이전 주" onClick=${() => setOffset(o => o - 1)}>${I('ChevronLeft', 15)}</button><button type="button" class=${cx('tl-navb', offset === 0 && 'on')} onClick=${() => setOffset(0)}>오늘</button><button type="button" class="tl-navb" aria-label="다음 주" onClick=${() => setOffset(o => o + 1)}>${I('ChevronRight', 15)}</button><strong>${label}</strong></div>
   <div class="tl-opts"><button type="button" class="chip" aria-pressed=${showShort} onClick=${() => setShowShort(v => !v)}>3일 미만도 보기${!showShort && short > 0 && html`<span>${short}</span>`}</button><div class="tl-seg" role="group" aria-label="보는 기간">${[[14, '2주'], [28, '4주']].map(([v, l]) => html`<button type="button" key=${v} class=${cx(range === v && 'on')} aria-pressed=${range === v} onClick=${() => setRange(v)}>${l}</button>`)}</div></div>
  </div>
  <div class="tl-desk"><div class="tl-chart">
   <div class="tl-grid" style=${cols}>${days.map(d => html`<i key=${d} class=${cx(we(d) && 'we')}></i>`)}${tIdx >= 0 && tIdx < N && html`<b class="tl-now" style=${`left:${P(nowPos)}`}></b>`}</div>
   <div class="tl-row tl-head"><span></span><div class="tl-days" style=${cols}>${days.map((d, i) => html`<span key=${d} class=${cx(i === tIdx && 'now', we(d) && 'we')}>${i === 0 || d.endsWith('-01') ? `${Number(d.slice(5, 7))}/${Number(d.slice(8))}` : Number(d.slice(8))}<small>${i === tIdx ? '오늘' : '일월화수목금토'[teamWeekday(d)]}</small></span>`)}</div></div>
   ${groups.map(g => html`<div class="tl-row tl-group" key=${g.key}>${whoOf(g)}<div class="tl-lanes">${g.list.length ? g.list.map(lane) : html`<p class="tl-empty">이 기간 업무 없음</p>`}</div></div>`)}
  </div></div>
  <div class="tl-mob">${groups.map(g => html`<div class="tl-mgroup" key=${g.key}>${whoOf(g)}${g.list.length ? g.list.map(mrow) : html`<p class="tl-empty">이 기간 업무 없음</p>`}</div>`)}</div>
  <div class="tl-foot">
   <div class="tl-legend"><span><i class="sw fill"></i>채움 끝 = 진행률만큼 온 날</span><span><i class="sw now"></i>오늘</span><span><i class="sw todo"></i>예정</span><span><i class="sw hot"></i>급함 · 오늘·내일 마감</span><span><i class="sw late"></i>마감 지남</span><span><i class="sw risk"></i>지연 위험</span>${onPatch ? html`<span class="tl-hint">막대를 끌어 일정 이동 · 양 끝을 끌어 시작일·마감 조정</span>` : ''}${outside > 0 && html`<span class="tl-outside">이 기간 밖 ${outside}건</span>`}</div>
   ${missing.length > 0 && html`<div class="tl-missing"><span>시작일이나 마감이 없어 빠진 업무 ${missing.length}건</span>${missing.slice(0, 8).map(x => html`<button type="button" class="chip" key=${x.id} title="눌러서 시작일·마감 정하기" onClick=${() => onOpen(x.id)}>${x.title}</button>`)}${missing.length > 8 && html`<small>외 ${missing.length - 8}건</small>`}</div>`}
  </div>
 </div>`;
}

function TeamOrders({items, who, onWho, isAdmin, cmap, onOpen, onCreate, onImport, onPatch, onChecklist, onHandoff, busy, me}) {
 const [checksOpen, setChecksOpen] = useState({});
 async function toSub(x, t) { try { await onChecklist(x, {type: 'add', texts: [t.slice(0, 200)]}); setTitle(''); setChecksOpen(o => ({...o, [x.id]: true})); toast.success(`‘${x.title}’의 세부 업무로 넣었어요.`); } catch {} }
 const [title, setTitle] = useState(''), [assignee, setAssignee] = useState(isAdmin ? '' : (me && me.name) || ''), [dueMode, setDueMode] = useState('none'), [dueDate, setDueDate] = useState(''), [priority, setPriority] = useState('share');
 const names = teamNames();
 const dueOf = () => dueMode === 'today' ? today() : dueMode === 'tomorrow' ? offsetDate(today(), 1) : dueMode === 'dayafter' ? offsetDate(today(), 2) : dueMode === 'date' ? dueDate : '';
 async function submit(e) { e.preventDefault(); const t = title.trim(); if (!t || busy) return; try { await onCreate({title: t.slice(0, 150), assignee, due: dueOf(), priority}); setTitle(''); } catch {} }
 const list = (who === 'all' ? items : who === 'none' ? items.filter(x => !x.assignee) : items.filter(x => teamHas(x, who))).sort(teamByDue);
 const filters = [['all', '전체', items.length], ...names.map(n => [n, n, items.filter(x => teamHas(x, n)).length]), ['none', '미배정', items.filter(x => !x.assignee).length]];
 return html`<section class="tb-orders">
  <form class="quick-task pl-add tb-add" onSubmit=${submit}><div class="quick-compose">${I('Plus', 18)}<input aria-label="오더 제목" placeholder=${isAdmin ? '디자인팀에 맡길 일을 한 줄로 적고 Enter' : '내가 맡은 일이나 팀에 올릴 업무를 한 줄로 적고 Enter'} maxLength="150" value=${title} onInput=${e => setTitle(e.target.value)} /><button class="quick-submit" disabled=${!title.trim() || busy} aria-label="오더 등록">${I('ArrowRight', 18)}</button></div>
   <${TeamSimilar} text=${title} items=${items} busy=${busy} onPick=${toSub} />
   <div class="quick-task-options">
    <div class="chip-group" role="group" aria-label="담당"><span>담당</span>${[['', '미배정'], ...names.map(n => [n, n]), ['모두', '셋 다']].map(([v, l]) => html`<button type="button" key=${l} class="chip" aria-pressed=${teamOn(assignee, v)} onClick=${() => setAssignee(a => teamToggle(a, v))}>${l}</button>`)}</div>
    <div class="chip-group" role="group" aria-label="마감"><span>마감</span>${[['none', '없음'], ['today', '오늘'], ['tomorrow', '내일'], ['dayafter', '모레']].map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${dueMode === v} onClick=${() => setDueMode(v)}>${l}</button>`)}<input type="date" class="chip-date" aria-label="마감일 직접 선택" value=${dueMode === 'date' ? dueDate : ''} onInput=${e => { setDueDate(e.target.value); setDueMode(e.target.value ? 'date' : 'none'); }} /></div>
    <div class="chip-group" role="group" aria-label="중요도"><span>중요도</span>${Object.entries(taskPriorities).map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${priority === v} onClick=${() => setPriority(v)}>${l}</button>`)}</div>
   </div></form>
  <div class="tb-bar"><div class="dv-who" role="group" aria-label="담당 필터">${filters.map(([v, l, n]) => html`<button type="button" key=${v} class="chip" aria-pressed=${who === v} onClick=${() => onWho(v)}>${l}<span>${n}</span></button>`)}</div>${isAdmin && html`<button type="button" class="tb-import-btn" onClick=${onImport}>${I('Download', 15)}A 보드에서 불러오기</button>`}</div>
  <div class="pl-group tb-list">${!list.length ? html`<p class="tb-none pad">${who === 'all' ? (isAdmin ? '아직 오더가 없어요. 위에서 적거나 A 보드에서 불러와 주세요.' : '아직 오더가 없어요. 위에서 적어 주세요.') : '해당하는 업무가 없어요.'}</p>` : list.map(x => { const d = dDay(x.due), st = checkStat(x); return html`<div class=${cx('tb-row', x.issue && 'has-issue', x.priority !== 'share' && 'prio-' + x.priority, teamDelayed(x) && 'late', x.status === 'hold' && 'hold')} key=${x.id}>
   <${TeamDuePick} x=${x} busy=${busy} onPatch=${onPatch} />
   <div class="tb-row-main"><button type="button" class="pl-title" onClick=${() => onOpen(x.id)}><strong>${isAdmin && teamIsNew(x) ? html`<i class="fresh-dot" title=${`${x.author_name}님이 새로 추가`}></i>` : ''}${x.title}</strong>${teamDelayed(x) && html`<${TeamLateTag} x=${x} />`}${x.due ? html`<span class="pl-date">${shortDate(x.due)} 마감</span>` : ''}</button>${descLine(x) && html`<button type="button" class="pl-desc" onClick=${() => onOpen(x.id)}>${descLine(x)}</button>`}
    <span class="pl-tags">${teamByMember(x) && html`<span class="tag tb-by">${x.author_name} 추가</span>`}${teamStartLabel(x) && html`<span class=${cx('tag tb-start', x.start_on < today() && 'late')}>${I('CalendarDays', 12)}${teamStartLabel(x)}</span>`}${x.src_board && !cOnly() && html`<span class="tag tb-src" title=${`${x.src_board} 보드 원본: ${x.src_title}`}>${I('Link2', 12)}${x.src_board}${x.topic_label ? ` · ${x.topic_label}` : ''}</span>`}${x.issue && html`<span class=${'tag tb-issue ' + x.issue}>${I('AlertCircle', 12)}${TEAM_ISSUES[x.issue]}</span>`}<button type="button" class=${cx('tag tb-check-chip', checksOpen[x.id] && 'on', !st.total && 'empty')} aria-expanded=${!!checksOpen[x.id]} onClick=${() => setChecksOpen(o => ({...o, [x.id]: !o[x.id]}))}>${I('ListChecks', 12)}${st.total ? `세부 ${st.done}/${st.total}` : '세부 업무'}${I(checksOpen[x.id] ? 'ChevronUp' : 'ChevronDown', 12)}</button><button type="button" class=${cx('reply-chip', cmap[x.id] && 'has')} onClick=${() => onOpen(x.id)}>${I('MessageCircle', 12)}${cmap[x.id] ? `댓글 ${cmap[x.id]}` : '댓글'}</button></span></div>
   <${TeamWhoPick} x=${x} busy=${busy} onPatch=${onPatch} onHandoff=${onHandoff} />
   <span class=${'tag priority-tag ' + x.priority}>${taskPriorities[x.priority]}</span>
   <span class="tb-prog"><i><b style=${`width:${x.progress || 0}%`}></b></i><em>${x.progress || 0}%</em></span>
   <select class=${'tb-status-sel ' + x.status} aria-label="상태" value=${x.status} disabled=${busy} onChange=${e => onPatch(x, {status: e.target.value}, `상태 ${statuses[e.target.value]}`)}>${Object.entries(statuses).map(([v, l]) => html`<option key=${v} value=${v}>${l}</option>`)}</select>
   ${checksOpen[x.id] && html`<div class="tb-arow-checks"><${Checklist} item=${x} editable=${true} busy=${busy} onAct=${onChecklist} compact=${true} /></div>`}
  </div>`; })}</div>
 </section>`;
}

// Mini: 줄 모양(C는 TeamMini, A·B는 AbMini).
function TeamDue({items, done, cmap, onOpen, Mini = TeamMini, tools = null}) {
 const [f, setF] = useState('all');
 const t = today(), wEnd = offsetDate(mondayOf(t), 6), nEnd = offsetDate(wEnd, 7);
 const groups = [['late', '지난 마감', x => x.due && x.due < t, 'late'], ['today', '오늘', x => x.due === t, 'today'], ['week', '이번 주', x => x.due > t && x.due <= wEnd, ''], ['next', '다음 주', x => x.due > wEnd && x.due <= nEnd, ''], ['later', '그 후', x => x.due > nEnd, ''], ['none', '마감 없음', x => !x.due, 'muted']];
 const sorted = [...items].sort(teamByDue), fin = [...done].filter(x => x.due).sort((a, b) => doneAt(b).localeCompare(doneAt(a)));
 const chips = [['all', '전체', items.length], ...groups.map(([k, l, fn]) => [k, l, sorted.filter(fn).length]), ['done', '마감 완료', fin.length]];
 const shown = f === 'all' ? groups : groups.filter(g => g[0] === f);
 const row = x => html`<${Mini} key=${x.id} x=${x} cmap=${cmap} onOpen=${onOpen} extra=${x.due ? html`<span class="tb-date">${teamDay(x.due)}</span>` : ''} />`;
 return html`<section class="tb-due">
  <div class="dv-who tb-due-chips" role="group" aria-label="마감 구분">${chips.map(([k, l, n]) => html`<button type="button" key=${k} class=${cx('chip', k === 'late' && n && 'late')} aria-pressed=${f === k} onClick=${() => setF(k)}>${l}<span>${n}</span></button>`)}${tools && html`<span class="dv-tools">${tools}</span>`}</div>
  ${f === 'done' ? (fin.length ? html`<div class="pl-group tb-due-group done"><div class="pl-group-head"><span>마감 완료</span><small>${fin.length}건 · 최근 완료순</small></div>${fin.slice(0, 80).map(x => html`<${Mini} key=${x.id} x=${x} cmap=${cmap} onOpen=${onOpen} extra=${html`<span class=${cx('tb-date', inSeoul(doneAt(x)) > x.due && 'late')}>${shortDate(x.due)} 마감 · ${teamDay(inSeoul(doneAt(x)))} 완료${inSeoul(doneAt(x)) > x.due ? ' (늦음)' : ''}</span>`} />`)}</div>` : html`<p class="tb-none pad">마감일이 있던 완료 업무가 아직 없어요.</p>`)
   : shown.map(([k, l, fn, c]) => { const list = sorted.filter(fn); return (list.length > 0 || f !== 'all') && html`<div class=${cx('pl-group tb-due-group', c)} key=${k}><div class="pl-group-head"><span>${l}</span><small>${list.length}건</small></div>${list.length ? list.map(row) : html`<p class="tb-none pad">해당하는 업무가 없어요.</p>`}</div>`; })}
  ${f === 'all' && !items.length && html`<p class="tb-none pad">남은 업무가 없어요.</p>`}
 </section>`;
}

function TeamIssues({items, comments, all, cmap, onOpen, onPatch, busy}) {
 const [view, setView] = useState('open'), [how, setHow] = useState({});
 const resolved = all.flatMap(x => x.issue_log.map((h, i) => ({...h, x, key: x.id + ':' + i}))).sort((a, b) => b.resolved_at.localeCompare(a.resolved_at));
 const recent = comments.filter(c => all.some(x => x.id === c.item_id)).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 15);
 const titleOf = id => (all.find(x => x.id === id) || {}).title || '';
 return html`<section class="tb-issues">
  <div class="pl-group"><div class="pl-group-head tb-issue-head"><span>특이사항</span><div class="dv-who" role="group" aria-label="특이사항 보기"><button type="button" class=${cx('chip', items.length && 'late')} aria-pressed=${view === 'open'} onClick=${() => setView('open')}>열림<span>${items.length}</span></button><button type="button" class="chip" aria-pressed=${view === 'done'} onClick=${() => setView('done')}>해결됨<span>${resolved.length}</span></button></div><small>업무 상세에서 막힘 / 일정 위험 / 확인 필요를 표시하면 여기에 모여요</small></div>
   ${view === 'done' ? (!resolved.length ? html`<p class="tb-none pad">아직 해결된 특이사항이 없어요.</p>` : resolved.map(h => html`<div class="tb-issue-row resolved" key=${h.key}><span class=${'tb-issue ' + h.issue}>${I('Check', 13)}${TEAM_ISSUES[h.issue]}</span><button type="button" class="tb-issue-main" onClick=${() => onOpen(h.x.id)}><strong>${h.x.title}</strong><span>${h.note || TEAM_ISSUE_HINT[h.issue]}</span>${h.how && html`<span class="tb-issue-how">${I('Check', 12)}${h.how}</span>`}<small>보고 ${h.by || '-'}${h.at ? ` · ${teamDay(inSeoul(h.at))} ${teamClock(h.at)}` : ''} → 해결 ${h.resolved_by} · ${teamDay(inSeoul(h.resolved_at))} ${teamClock(h.resolved_at)}</small></button><span class="tb-date">${h.x.status === 'done' ? '업무 완료' : statuses[h.x.status]}</span></div>`)) : !items.length ? html`<p class="tb-none pad">지금 보고된 특이사항이 없어요.</p>` : items.map(x => html`<div class=${'tb-issue-row ' + x.issue} key=${x.id}><span class=${'tb-issue ' + x.issue}>${I('AlertCircle', 13)}${TEAM_ISSUES[x.issue]}</span><button type="button" class="tb-issue-main" onClick=${() => onOpen(x.id)}><strong>${x.title}</strong><span>${x.issue_note || TEAM_ISSUE_HINT[x.issue]}</span><small>${x.issue_by || ''}${x.issue_at ? ` · ${teamDay(inSeoul(x.issue_at))} ${teamClock(x.issue_at)}` : ''} · 담당 ${teamWho(x.assignee)} · ${dDay(x.due).label}</small></button><span class="tb-resolve"><input maxLength="200" placeholder="어떻게 해결했는지 (선택)" value=${how[x.id] || ''} onInput=${e => { const v = e.target.value; setHow(h => ({...h, [x.id]: v})); }} /><button type="button" class="dv-undo" disabled=${busy} onClick=${() => onPatch(x, {issue: '', issue_note: '', issue_how: (how[x.id] || '').trim()}, '특이사항 해결')}>해결</button></span></div>`)}</div>
  <div class="pl-group"><div class="pl-group-head"><span>최근 댓글 · 보고</span><small>${recent.length}건</small></div>${!recent.length ? html`<p class="tb-none pad">아직 댓글이 없어요.</p>` : recent.map(c => html`<button type="button" class="tb-feed" key=${c.id} onClick=${() => onOpen(c.item_id)}><${Av} name=${personName(c.author_name)} mini /><span><strong>${personName(c.author_name)}</strong><em>${titleOf(c.item_id)}</em><p>${c.body}</p></span><small>${teamDay(inSeoul(c.created_at))} ${teamClock(c.created_at)}</small></button>`)}</div>
 </section>`;
}

// 월별 KPI(11-04, 이현성만 · 완료 탭의 '월별 KPI' 태그): 달마다 사람별 완료 수와 마감 안에 끝낸 비율.
// 완료 달 = 완료 시각의 서울 날짜. 담당이 여러 명이면 각자에게 1건씩(팀 전체 칸은 업무 수). 비율 = 마감일까지 완료 / 마감이 있던 완료(마감 없는 업무는 비율에서 뺌).
// 비용 계산식(11-09, 이현성만): 시간당 = 비용 ÷ 작업 시간(사람별 시간 합계), 1일당 = 비용 ÷ 작업일(최종 완료 때 적은 작업일, 없으면 시간 ÷ 8h).
// 사람 몫 = 비용 × (그 사람 시간 ÷ 프로젝트 전체 시간). 시간이 없는 프로젝트는 몫 · 시간당에서 빠진다(miss).
const costAmt = (costs, x) => Math.max(0, Number(((costs || {})[x.id] || {}).amount) || 0);
const costCalc = (x, amt) => { const h = hoursOf(x), d = x.work_days > 0 ? x.work_days : h > 0 ? tDays(h) : 0; return {h, d, perH: amt > 0 && h > 0 ? amt / h : 0, perD: amt > 0 && d > 0 ? amt / d : 0}; };
const costFormula = (amt, k) => [k.h > 0 ? `시간당 ${wonText(k.perH)} (÷ ${fmtH(k.h)})` : '작업 시간 없음', k.d > 0 ? `1일당 ${wonText(k.perD)} (÷ ${fmtDays(k.d)})` : ''].filter(Boolean).join(' · ');
const costSum = (list, costs, name = '') => {
 let c = 0, cH = 0, h = 0, n = 0, miss = 0;
 for (const x of list) {
  const a = costAmt(costs, x); if (!a) continue;
  const H = hoursOf(x);
  if (!name) { c += a; n++; if (H > 0) { cH += a; h += H; } else miss++; continue; }
  const mine = H > 0 ? hoursBy(x)[name] || 0 : 0;
  if (mine > 0) { const sh = (a * mine) / H; c += sh; cH += sh; h += mine; n++; }
 }
 return {c, cH, h, n, miss, perH: h > 0 ? cH / h : 0};
};
// 비용 입력 칸: '300만' · '1.5억' · '3,000,000'. Enter · 칸을 벗어나면 저장, Esc는 되돌림. 입력 중에는 옆에 만 · 억 단위로 보여 준다.
function CostInput({id, value = 0, label = '비용', disabled = false, autoFocus = false, onCommit, onCancel = null}) {
 const show = v => (v ? wonNum(v) : ''), [t, setT] = useState(show(value)), [focus, setFocus] = useState(false), ref = useRef(null), skip = useRef(false);
 useEffect(() => { if (!focus) setT(show(value)); }, [value]);
 useEffect(() => { if (autoFocus && ref.current) ref.current.focus(); }, []);
 const n = parseWon(t), bad = t.trim() !== '' && !Number.isFinite(n);
 const commit = () => {
  if (skip.current) { skip.current = false; return; }
  if (bad) { setT(show(value)); if (onCancel) onCancel(); return; }
  const v = n || 0; setT(show(v));
  if (v !== value) onCommit(v); else if (onCancel) onCancel();
 };
 const keys = e => {
  if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
  else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); skip.current = true; setT(show(value)); e.target.blur(); if (onCancel) onCancel(); }
 };
 return html`<span class=${cx('cost-in', bad && 'bad', focus && 'focus')}>${I('Wallet', 14)}<input id=${id} ref=${ref} type="text" inputmode="numeric" autocomplete="off" aria-label=${label} placeholder="예: 300만" maxLength="24" value=${t} disabled=${disabled} onFocus=${() => setFocus(true)} onBlur=${() => { setFocus(false); commit(); }} onInput=${e => setT(e.target.value)} onKeyDown=${keys} /><em>원</em>${t.trim() && Number.isFinite(n) && n > 0 ? html`<small>${wonText(n)}</small>` : bad ? html`<small class="bad">숫자 · 만 · 억으로</small>` : ''}</span>`;
}
// 비용 메모(11-11, 사용자 '비용 아래 메모 살짝'): 한 줄(100자), Enter · 칸을 벗어나면 저장, Esc는 되돌림. costs 문서의 note.
const costMemo = (costs, x) => String(((costs || {})[x.id] || {}).note || '');
function CostMemo({id, value = '', disabled = false, label = '비용 메모', onCommit}) {
 const [t, setT] = useState(value), [focus, setFocus] = useState(false), skip = useRef(false);
 useEffect(() => { if (!focus) setT(value); }, [value]);
 const commit = () => { if (skip.current) { skip.current = false; return; } const v = t.trim().slice(0, 100); setT(v); if (v !== value) onCommit(v); };
 return html`<label class=${cx('tb-cost-memo', focus && 'focus')}>${I('NotebookPen', 13)}<input id=${id} type="text" maxLength="100" aria-label=${label} placeholder="메모 (예: 외주비 포함 · 부가세 별도)" value=${t} disabled=${disabled} onFocus=${() => setFocus(true)} onBlur=${() => { setFocus(false); commit(); }} onInput=${e => setT(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); skip.current = true; setT(value); e.target.blur(); } }} /></label>`;
}
// 업무 상세의 비용 줄(이현성만): 입력 + 계산식(시간당 · 1일당).
function CostField({x, kit}) {
 const amt = costAmt(kit.costs, x), memo = costMemo(kit.costs, x), blocked = kit.err === 'rules';
 return html`<div class="tb-cost">
  <${CostInput} value=${amt} label=${`프로젝트 비용: ${x.title}`} disabled=${blocked} onCommit=${a => kit.onSave(x, {amount: a})} />
  <small class="tb-cost-lock">${I('Lock', 11)}이현성에게만 보여요</small>
  ${blocked ? html`<p class="tb-cost-calc warn">Firebase 규칙에서 이현성 줄에 'P'를 넣으면 저장 · 표시돼요<button type="button" class="text-button tb-cost-retry" onClick=${kit.retry}>${I('RefreshCw', 12)}다시 확인</button></p>` : amt > 0 ? html`<p class="tb-cost-calc">${costFormula(amt, costCalc(x, amt))}</p>` : html`<p class="tb-cost-calc muted">적으면 완료 KPI에서 시간당 · 1일당 · 사람별 몫을 계산해요</p>`}
  <${CostMemo} value=${memo} disabled=${blocked} label=${`비용 메모: ${x.title}`} onCommit=${t => kit.onSave(x, {note: t})} />
 </div>`;
}
// 완료 KPI 프로젝트 줄의 비용(이현성만): 누르면 그 자리에서 고치기.
function KpiProjCost({x, kit}) {
 const [ed, setEd] = useState(false), amt = costAmt(kit.costs, x), memo = costMemo(kit.costs, x), blocked = kit.err === 'rules';
 if (ed) return html`<div class="kpi-proj-cost edit"><${CostInput} value=${amt} autoFocus=${true} label=${`프로젝트 비용: ${x.title}`} onCommit=${v => { setEd(false); kit.onSave(x, {amount: v}); }} onCancel=${() => setEd(false)} /></div>`;
 return html`<div class="kpi-proj-cost">${amt > 0 ? html`<button type="button" class="kpi-cost-btn on" disabled=${blocked} title="비용 고치기" onClick=${() => setEd(true)}>${I('Wallet', 12)}비용 <b>${wonText(amt)}</b>${I('Pencil', 11)}</button><span>${costFormula(amt, costCalc(x, amt))}</span>` : html`<button type="button" class="kpi-cost-btn" disabled=${blocked} onClick=${() => setEd(true)}>${I('Plus', 12)}비용 적기</button>`}${memo ? html`<small class="kpi-cost-memo" title=${memo}>${I('NotebookPen', 11)}${memo}</small>` : ''}</div>`;
}
function TeamKpi({items, all = items, cost = null, onMonth, onBack, onOpen = null}) {
 const names = teamNames(), cur = thisMonth(), [pm, setPm] = useState(cur);
 // 작업 시간(11-09): 그달 날짜로 적힌 사람별 시간(업무보고 · 세부 업무 · 업무에 바로), 모든 업무 기준. 전체 기간은 날짜 없는 시간도.
 const logMonths = new Set(); all.forEach(t => taskLogs(t).forEach(l => Object.keys(l).forEach(k => { const d = tlParse(k).day; if (d) logMonths.add(d.slice(0, 7)); })));
 const months = [...new Set([cur, ...items.map(doneMonth).filter(Boolean), ...logMonths])].sort().reverse();
 const hoursAt = (name, m) => all.reduce((a, t) => a + (m === 'all' ? (name ? hoursBy(t)[name] || 0 : hoursOf(t)) : taskLogs(t).reduce((b, l) => b + Object.entries(l).reduce((c2, [k, h]) => { const p = tlParse(k); return c2 + ((!name || p.name === name) && p.day.slice(0, 7) === m ? Number(h) || 0 : 0); }, 0), 0)), 0);
 const stat = list => { const due = list.filter(x => x.due), on = due.filter(x => inSeoul(doneAt(x)) <= x.due).length, eff = x => (x.work_days > 0 ? x.work_days : hoursOf(x) > 0 ? tDays(hoursOf(x)) : 0), w = list.filter(x => eff(x) > 0), sum = w.reduce((a, x) => a + eff(x), 0); return {n: list.length, on, due: due.length, wn: w.length, sum}; };
 const cell = (s, k, h = 0, cs = null) => html`<td key=${k}><b>${s.n}</b>${s.due ? html`<small class=${cx('kpi-rate', s.on === s.due && 'full')}>제때 ${Math.round(s.on / s.due * 100)}%<em>${s.on}/${s.due}</em></small>` : html`<small class="kpi-rate none">마감 있는 업무 없음</small>`}${s.wn ? html`<small class="kpi-wd">작업일 ${fmtDays(s.sum)} · 평균 ${fmtDays(Math.round(s.sum / s.wn * 10) / 10)}${s.wn < s.n ? html`<em>${s.wn}/${s.n}건</em>` : ''}</small>` : s.n ? html`<small class="kpi-wd none">시간 · 작업일 없음</small>` : ''}${h > 0 ? html`<small class="kpi-h">작업 시간 ${fmtH(h)}<em>≈ ${fmtDays(tDays(h))}</em></small>` : ''}${cs && cs.c > 0 ? html`<small class="kpi-cost" title=${cs.miss ? `작업 시간 없는 프로젝트 ${cs.miss}건은 시간당에서 빠져요` : ''}>${k ? '몫' : '비용'} ${wonText(cs.c)}${cs.perH > 0 ? html`<em>시간당 ${wonText(cs.perH)}</em>` : ''}</small>` : ''}</td>`;
 const row = (k, label, list) => html`<tr key=${k} class=${cx(k === 'all' && 'kpi-all', k === cur && 'kpi-cur')}><th>${k !== 'all' ? html`<button type="button" class="kpi-month" title="이 달 완료 목록 보기" onClick=${() => onMonth(k)}>${label}${I('ChevronRight', 12)}</button>` : label}</th>${[list, ...names.map(n => list.filter(x => teamHas(x, n)))].map((l, i) => cell(stat(l), i, hoursAt(i ? names[i - 1] : '', k), cost ? costSum(list, cost.costs, i ? names[i - 1] : '') : null))}</tr>`;
 return html`<div class="kpi">
  <div class="kpi-head"><strong>월별 KPI</strong><small>${I('Lock', 12)}이현성에게만 보여요</small><button type="button" class="text-button kpi-back" onClick=${onBack}>완료 목록 보기${I('ChevronRight', 13)}</button></div>
  <div class="kpi-scroll"><table class="kpi-table"><thead><tr><th>달</th><th>팀 전체</th>${names.map(n => html`<th key=${n}>${n}<${RoleTag} name=${n} /></th>`)}</tr></thead>
   <tbody>${row('all', '전체 기간', items)}${months.map(m => row(m, monthLabel(m, true), items.filter(x => doneMonth(x) === m)))}</tbody></table></div>
  <p class="kpi-note">완료 수 = 그 달에 완료한 업무(담당이 여러 명이면 각자 1건씩, 팀 전체는 업무 수) · 제때 = 마감일까지 완료한 비율(마감이 있던 업무만) · 작업일 = 최종 완료 때 적은 작업일, 없으면 작업 시간 ÷ 8h · 평균(작업일이 있는 업무만, n/m건 = 있는 수/완료 수) · 작업 시간 = 그 달 날짜로 적힌 사람별 시간(업무보고 · 세부 업무, 진행 중 업무 포함, 8h = 1일)${cost ? ' · 비용 = 그 달 완료한 프로젝트에 적은 비용, 시간당 = 비용 ÷ 그 프로젝트들 작업 시간 · 몫 = 비용 × (그 사람 시간 ÷ 프로젝트 전체 시간)' : ''}</p>
  ${(() => { const projs = items.filter(x => pm === 'all' || doneMonth(x) === pm).map(x => ({x, h: hoursOf(x), by: hoursBy(x)})).sort((a, b) => b.h - a.h || doneAt(b.x).localeCompare(doneAt(a.x))), tot = projs.reduce((a, p) => a + p.h, 0), cs = cost ? costSum(projs.map(p => p.x), cost.costs) : null; return html`<div class="kpi-proj">
   <div class="kpi-proj-head"><strong>프로젝트별 작업 시간</strong><small>완료한 업무 · 사람별 시간 합계 · 8h = 1일</small>${tot > 0 ? html`<b class="kpi-proj-tot">${fmtH(tot)}<em>≈ ${fmtDays(tDays(tot))}</em></b>` : ''}${cs && cs.c > 0 ? html`<b class="kpi-proj-ctot">${I('Wallet', 13)}${wonText(cs.c)}${cs.perH > 0 ? html`<em>시간당 ${wonText(cs.perH)}</em>` : ''}</b>` : ''}</div>
   ${cost && cost.err === 'rules' ? html`<p class="kpi-cost-warn">${I('Lock', 12)}비용은 Firebase 규칙에서 이현성 줄에 'P'를 넣으면 저장 · 표시돼요<button type="button" class="text-button tb-cost-retry" onClick=${cost.retry}>${I('RefreshCw', 12)}다시 확인</button></p>` : ''}
   <div class="kpi-proj-months" role="group" aria-label="완료한 달">${['all', ...months.filter(m => m === cur || items.some(x => doneMonth(x) === m))].map(m => html`<button type="button" key=${m} class="chip" aria-pressed=${pm === m} onClick=${() => setPm(m)}>${m === 'all' ? '전체' : monthLabel(m)}</button>`)}</div>
   ${projs.length ? html`<ul class="kpi-proj-list">${projs.map(({x, h, by}) => html`<li key=${x.id}><button type="button" class="kpi-proj-title" disabled=${!onOpen} onClick=${() => onOpen && onOpen(x.id)}>${x.title}</button><span class="kpi-proj-h">${h ? html`<b>${fmtH(h)}</b><em>≈ ${fmtDays(tDays(h))}</em>` : html`<em class="none">시간 없음</em>`}</span><${PjWho} x=${x} by=${by} amt=${cost ? costAmt(cost.costs, x) : 0} />${cost ? html`<${KpiProjCost} x=${x} kit=${cost} />` : ''}</li>`)}</ul>` : html`<p class="kpi-proj-empty">${pm === 'all' ? '완료한 업무가 없어요.' : '이 달에 완료한 업무가 없어요.'}</p>`}
  </div>`; })()}
 </div>`;
}
// 최종 완료 창(11-05, 이현성만, 사용자 '시작일 · 실제 작업일 · 최종 종료일 · 딜레이 사유 · 히스토리 메모'): 시작일(업무 시작일 → 진행 중이 된 날 → 등록일)과
// 최종 종료일(완료하는 날 · 나중에 적으면 완료한 날)을 미리 채우고, 실제 작업일(꼭, 반나절 단위)은 그 사이 주말을 뺀 날 수로 채운다(직접 고치기 전까지는 날짜를 바꾸면 따라감).
// 마감이 있고 종료일이 마감보다 늦으면 딜레이 사유 칸을 강조(사유 칩 + 한 줄, 선택). mode 'done' = 완료로 바꾸는 중(취소하면 완료 안 함), 'edit' = 완료한 뒤 적기 · 고치기.
const WORK_DELAYS = ['자료 회신 지연', '피드백 지연', '요청 · 범위 변경', '수정 반복', '다른 업무 우선', '기타'];
// 기록의 시작일 · 종료일(예전 기록은 업무 시작일 · 완료한 날로).
const workStartOf = x => x.work_start || teamWorkStart(x) || inSeoul(doneAt(x));
const workEndOf = x => x.work_end || inSeoul(doneAt(x));
// 하루(YYYY-MM-DD)에 iso의 서울 시각을 붙인 ISO — 최종 종료일로 완료 시각의 날짜만 바꿀 때.
const atDay = (day, iso) => { const b = iso ? new Date(iso) : new Date(), hms = isNaN(b) ? '18:00:00' : new Date(b.getTime() + 9 * 36e5).toISOString().slice(11, 19); return new Date(`${day}T${hms}+09:00`).toISOString(); };
// 달 이동(YYYY-MM).
const fdMonth = (m, n) => { const [y, mo] = m.split('-').map(Number); return new Date(Date.UTC(y, mo - 1 + n, 1)).toISOString().slice(0, 7); };
const fdDay = d => `${shortDate(d)} (${'일월화수목금토'[teamWeekday(d)]})`;
// 기간 달력(11-05, 사용자 '캘린더 하나로 시작일 - 마감일을 직관적으로 찍어서'): 두 달(모바일 한 달)을 보여 주고, 시작일 → 종료일 순서로 누른다.
// 고른 기간은 띠로, 예정 마감 · 오늘은 날짜 아래 작은 글자로. 오늘 뒤는 못 고름.
function FdCalendar({start, end, pick, due, made = '', onPick}) {
 const t = today(), [hov, setHov] = useState('');
 const [base, setBase] = useState(() => fdMonth((end || start || t).slice(0, 7), -1));
 const lo = pick ? (hov && hov < start ? hov : start) : start, hi = pick ? (hov && hov > start ? hov : start) : end;
 const month = m => {
  const first = m + '-01', lead = (teamWeekday(first) + 6) % 7, dim = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(), n = Math.ceil((lead + dim) / 7) * 7, s0 = offsetDate(first, -lead);
  return html`<div class="tb-fd-month" key=${m}><div class="tb-fd-mh">${Number(m.slice(0, 4))}년 ${Number(m.slice(5))}월</div>
   <div class="tb-fd-grid tb-fd-wk">${'월화수목금토일'.split('').map((w, i) => html`<span key=${w} class=${cx(i >= 5 && 'we')}>${w}</span>`)}</div>
   <div class="tb-fd-grid">${Array.from({length: n}, (_, i) => {
    const d = offsetDate(s0, i); if (d.slice(0, 7) !== m) return html`<span key=${d} class="tb-fd-d out"></span>`;
    const wd = (teamWeekday(d) + 6) % 7, inR = !!lo && !!hi && d >= lo && d <= hi, isS = !!lo && d === lo, isE = !!hi && d === hi, fut = d > t;
    return html`<button type="button" key=${d} data-day=${d} class=${cx('tb-fd-d', inR && 'in', isS && 's', isE && 'e', wd >= 5 && 'we', fut && 'fut')} disabled=${fut} aria-label=${`${fdDay(d)}${d === made ? ' · 프로젝트 생성일' : ''}${d === due ? ' · 예정 마감' : ''}${d === t ? ' · 오늘' : ''}`} aria-pressed=${isS || isE} onClick=${() => onPick(d)} onMouseEnter=${() => pick && setHov(d)}><b>${Number(d.slice(8))}</b>${d === due ? html`<small class="due">마감</small>` : d === t ? html`<small>오늘</small>` : d === made ? html`<small class="made">생성</small>` : ''}</button>`;
   })}</div></div>`;
 };
 return html`<div class="tb-fd-cal" onMouseLeave=${() => setHov('')}>
  <button type="button" class="tb-fd-nav prev" aria-label="이전 달" onClick=${() => setBase(b => fdMonth(b, -1))}>${I('ChevronLeft', 16)}</button>
  <button type="button" class="tb-fd-nav next" aria-label="다음 달" disabled=${fdMonth(base, 1) >= t.slice(0, 7)} onClick=${() => setBase(b => fdMonth(b, 1))}>${I('ChevronRight', 16)}</button>
  <div class="tb-fd-months">${month(base)}${month(fdMonth(base, 1))}</div>
 </div>`;
}
// 마감을 늦출 때(11-10): 누구 사정(꼭) · 사유 칩(선택) · 한 줄 메모. 취소하면 마감은 그대로.
function TeamDueWhy({x, from, to, onCancel, onSave}) {
 const [side, setSide] = useState(''), [tags, setTags] = useState([]), [note, setNote] = useState(''), [round, setRound] = useState(null);
 const n = teamDayNum(to) - teamDayNum(from), mv = dueMoves(x), rN = roundNow(x) + 1;
 // 차수(11-17): '범위 변경'이나 '추가 작업 필요'를 고르면 'n차로 올리기'가 저절로 켜진다(직접 끄고 켤 수 있음, 한 번 누르면 그 뒤로는 저절로 안 바뀜).
 const up = round === null ? side === 'scope' || tags.includes('추가 작업 필요') : round;
 const save = e => { e.preventDefault(); if (side) onSave({side, tags: DUE_TAGS.filter(k => tags.includes(k)), note: note.trim().slice(0, 200), round: up}); };
 return html`<${Dialog} class="tb-duewhy" title="마감을 늦추는 이유" description=${x.title} onClose=${onCancel}>
  <form class="tb-dw-form" onSubmit=${save}>
   <div class="tb-dw-move"><span><small>지금 마감</small><b>${fdDay(from)}</b></span>${I('ArrowRight', 16)}<span><small>새 마감</small><b>${fdDay(to)}</b></span><em>+${n}일</em></div>
   ${mv.length ? html`<p class="tb-dw-hist">${I('History', 12)}처음 마감 ${fdDay(dueFirst(x))} · 지금까지 ${mv.length}번 조정</p>` : ''}
   <div class="tb-dw-row"><span class="tb-dw-label">누구 사정인가요?</span><div class="tb-dw-chips side" role="radiogroup" aria-label="누구 사정">${Object.entries(DUE_SIDES).map(([k, l]) => html`<button type="button" key=${k} role="radio" class=${k} aria-checked=${side === k} aria-pressed=${side === k} onClick=${() => setSide(k)}>${l}</button>`)}</div></div>
   <div class="tb-dw-row"><span class="tb-dw-label">사유<small>선택</small></span><div class="tb-dw-chips">${DUE_TAGS.map(k => html`<button type="button" key=${k} aria-pressed=${tags.includes(k)} onClick=${() => setTags(l => (l.includes(k) ? l.filter(v => v !== k) : [...l, k]))}>${k}</button>`)}</div></div>
   <button type="button" class=${cx('tb-dw-round', up && 'on')} aria-pressed=${up} onClick=${() => setRound(!up)}>${I('Layers3', 15)}<span><b>범위가 늘어 ${rN}차로 올리기</b><small>${up ? `업무가 ${rN}차가 되고 차수 이력에 남아요` : '마감만 바꾸고 차수는 그대로'}</small></span><i class="tb-dw-sw" aria-hidden="true"></i></button>
   <input type="text" class="tb-dw-note" maxLength="200" aria-label="한 줄 메모" placeholder=${up ? '무엇이 늘었나요? (예: 상세 2종 추가)' : '한 줄 메모 (예: 클라이언트가 원고를 다음 주에 준다고 함)'} value=${note} onInput=${e => setNote(e.target.value)} />
   <div class="tb-final-acts"><p class="tb-final-lock">${I('History', 12)}${up ? `${rN}차 시작 · 마감 이력에 남아요` : '마감 이력에 남아요'}</p><button type="button" class="secondary-button" onClick=${onCancel}>취소</button><button class="primary-button" disabled=${!side}>${I('Check', 15)}${up ? `${rN}차로 · 마감 늦추기` : '마감 늦추기'}</button></div>
  </form>
 <//>`;
}
function TeamFinalDone({x, mode = 'done', cost = null, onCancel, onSave}) {
 const t = today(), end0 = x.work_end || (mode === 'done' ? t : (inSeoul(doneAt(x)) || t)), s0 = x.work_start || teamWorkStart(x) || end0, start0 = s0 <= end0 ? s0 : end0;
 const guessOf = (a, b) => Math.max(1, teamWorkdays(a, b)), made = teamMadeDay(x), doing = teamDoingDay(x);
 const [start, setStart] = useState(start0), [end, setEnd] = useState(end0), [pick, setPick] = useState(false);
 // 세부 업무 시간(11-05): 다 적혀 있으면 실제 작업일 처음 값 = 시간 합계 ÷ 8(반나절 단위), 일부만 있으면 참고로만.
 // 11-09: 작업 시간(사람별 · 날짜별 합계)이 있으면 실제 작업일 처음 값 = 시간 ÷ 8h(반나절 단위).
 const subs = x.checklist || [], tSum = hoursOf(x), tBy = hoursBy(x), tD = tSum > 0 ? tDays(tSum) : 0, subNotes = subs.filter(c => c.note);
 // 참여 · 기여(11-10): 사람별 시간 합계를 여기서 고친다(옛 업무 채우기). 세부 업무 · 날짜 칸에 적힌 시간(fixed)보다 적게는 못 줄이고,
 // 고친 만큼은 업무 문서 time_log의 날짜 없는 칸('이름|')에 둔다 — 프로젝트 합계 · 비용 몫에는 들어가고 월별 그달 시간에는 안 들어간다.
 const fixed = useMemo(() => { const o = {}, add = (k, h) => { const p = tlParse(k); if (!p.name) return; o[p.name] = Math.round(((o[p.name] || 0) + (Number(h) || 0)) * 2) / 2; }; subs.forEach(c => Object.entries(c.time_log || {}).forEach(([k, h]) => add(k, h))); Object.entries(x.time_log || {}).forEach(([k, h]) => { if (tlParse(k).day) add(k, h); }); return o; }, [x]);
 const [hd, setHd] = useState(() => { const o = {}; pjPeople(x, tBy).forEach(p => { o[p.name] = String(p.h); }); return o; });
 const hv = nm => Math.max(fixed[nm] || 0, Math.min(999, Math.round((Number(hd[nm]) || 0) * 2) / 2));
 const people = Object.keys(hd).map(nm => ({name: nm, h: hv(nm), subs: subs.filter(c => checkPeople(c).includes(nm)).length})), H = people.reduce((a, p) => a + p.h, 0);
 const tlNext = () => { const log = {...(x.time_log || {})}; let ch = false; Object.keys(hd).forEach(nm => { const v = hv(nm); if (v === (tBy[nm] || 0)) return; const und = Math.max(0, Math.round((v - (fixed[nm] || 0)) * 2) / 2), k = tlKey(nm, ''); if (und > 0) log[k] = und; else delete log[k]; ch = true; }); return ch ? normTimeLog(log) : null; };
 const [days, setDays] = useState(() => String(x.work_days || (tSum > 0 ? tD : guessOf(start0, end0)))), [touched, setTouched] = useState(!!x.work_days);
 const [tags, setTags] = useState(() => x.work_delay_tags || []), [delay, setDelay] = useState(x.work_delay || ''), [note, setNote] = useState(x.work_note || '');
 const okDates = !pick && DATE_RE.test(start) && DATE_RE.test(end) && start <= end && end <= t;
 const guess = okDates ? guessOf(start, end) : 0, cal = okDates ? teamDayNum(end) - teamDayNum(start) + 1 : 0;
 const n = Number(days), ok = okDates && Number.isFinite(n) && n >= 0.5 && n <= 999;
 const late = x.due && okDates && end > x.due ? teamDayNum(end) - teamDayNum(x.due) : 0;
 // 실제 작업일을 직접 고치기 전이면 사람별 시간 합계(÷ 8h)를 따라간다.
 useEffect(() => { if (!touched && H > 0) setDays(String(tDays(H))); }, [H]);
 // 달력: 처음 누르면 시작일(종료일은 비움), 다음에 누르면 종료일(시작일보다 앞이면 서로 바꿈). 실제 작업일은 직접 고치기 전까지 기간을 따라간다.
 const onPick = d => {
  if (!pick) { setStart(d); setEnd(''); setPick(true); return; }
  const a = d < start ? d : start, b = d < start ? start : d;
  setStart(a); setEnd(b); setPick(false); if (!touched) setDays(String(H > 0 ? tDays(H) : guessOf(a, b)));
 };
 const step = d => { setTouched(true); setDays(v => String(Math.min(999, Math.max(0.5, Math.round(((Number(v) || 0) + d) * 2) / 2)))); };
 const toggleTag = k => setTags(l => (l.includes(k) ? l.filter(v => v !== k) : [...l, k]));
 const pullNotes = () => {
  const ts = new Set(tags); subNotes.forEach(c => noteParts(c.note).tags.forEach(k => { if (WORK_DELAYS.includes(k)) ts.add(k); })); setTags(WORK_DELAYS.filter(k => ts.has(k)));
  const add = subNotes.map(c => { const p = noteParts(c.note); return p.text ? `${c.text}: ${p.text}` : ''; }).filter(s => s && !delay.includes(s));
  if (add.length) setDelay(d => [d.trim(), ...add].filter(Boolean).join(' · ').slice(0, 300));
 };
 // 비용(11-09, 이현성만): 최종 완료 때 같이 적고 · 고친다. 업무 문서가 아니라 costs(board 'P')에 따로 저장.
 const cost0 = cost ? costAmt(cost.costs, x) : 0, [costV, setCostV] = useState(cost0), costRef = useRef(cost0), note0 = cost ? costMemo(cost.costs, x) : '', noteRef = useRef(note0);
 const save = async e => { e.preventDefault(); if (!ok) return; const tl = tlNext(), f = {work_start: start, work_end: end, work_days: Math.round(n * 2) / 2, work_delay_tags: WORK_DELAYS.filter(k => tags.includes(k)), work_delay: delay.trim().slice(0, 300), work_note: note.trim().slice(0, 2000), ...(tl ? {time_log: tl} : {})}; const amtCh = costRef.current !== cost0, noteCh = noteRef.current !== note0; if (cost && cost.err !== 'rules' && (amtCh || noteCh)) await cost.onSave(x, {...(amtCh ? {amount: costRef.current} : {}), ...(noteCh ? {note: noteRef.current} : {})}); onSave(f); };
 return html`<${Dialog} class="tb-final" title=${mode === 'done' ? '최종 완료' : '최종 완료 기록'} description=${x.title} onClose=${onCancel}>
  <form class="tb-final-form" onSubmit=${save}>
   <${FdBoard} x=${x} start=${start} end=${end} pick=${pick} okDates=${okDates} late=${late} guess=${guess} days=${ok ? n : 0} people=${people} hd=${hd} fixed=${fixed} onHours=${(nm, v) => setHd(o => ({...o, [nm]: v}))} onAdd=${nm => setHd(o => ({...o, [nm]: '0'}))} cost=${cost} costV=${costV} />
   <section class="tb-fd-period" aria-label="기간">
    <div class="tb-fd-made"><span>프로젝트 생성일</span><b>${made ? fdDay(made) : '-'}</b>${made && okDates && made <= end ? html`<small>생성부터 종료까지 주말 빼고 ${Math.max(1, teamWorkdays(made, end))}일 · 달력 ${teamDayNum(end) - teamDayNum(made) + 1}일</small>` : ''}</div>
    <div class="tb-fd-range">
     <div class="tb-fd-pt"><small>시작일${doing && start === doing ? ' · 진행 중 전환일' : ''}</small><b>${start ? fdDay(start) : '-'}</b></div>
     ${I('ArrowRight', 15)}
     <div class=${cx('tb-fd-pt', pick && 'wait')}><small>종료일</small><b>${pick ? '달력에서 눌러 주세요' : fdDay(end)}</b></div>
     <div class=${cx('tb-fd-due', late > 0 && 'late', !x.due && 'none')}><small>${I('Flag', 11)}예정 마감</small><b>${x.due ? fdDay(x.due) : '없음'}</b>${x.due && okDates ? html`<em>${late > 0 ? `${late}일 늦게 끝남` : '안에 끝남'}</em>` : ''}${dueMoves(x).length ? html`<small class="tb-fd-due0" title=${dueMoves(x).map(dueStep).join('\n')}>처음 ${shortDate(dueFirst(x))} · ${dueMoves(x).length}번 조정</small>` : ''}</div>
     <div class="tb-fd-len">${okDates ? html`<b>${guess}일</b><small>주말 빼고 · 달력 ${cal}일</small>` : ''}</div>
    </div>
    <${FdCalendar} start=${start} end=${end} pick=${pick} due=${x.due} made=${made} onPick=${onPick} />
    <p class="tb-fd-note"><span>${pick ? '종료일을 눌러 주세요' : '시작일 → 종료일 순서로 누르면 기간이 바뀌어요'}</span></p>
   </section>
   <div class="tb-fd-row"><label for="tb-final-n">실제 작업일</label>
    <div class="tb-fd-work"><div class="tb-fd-step"><button type="button" aria-label="반나절 빼기" onClick=${() => step(-0.5)}>${I('Minus', 15)}</button><input id="tb-final-n" type="number" inputmode="decimal" min="0.5" max="999" step="0.5" value=${days} ref=${focusQuiet} onInput=${e => { setTouched(true); setDays(e.target.value); }} /><em>일</em><button type="button" aria-label="반나절 더하기" onClick=${() => step(0.5)}>${I('Plus', 15)}</button></div>
     <span class="tb-fd-sub">${okDates ? `기간 ${guess}일 중` : ''}</span>${okDates && n !== guess ? html`<button type="button" class="text-button tb-fd-fit" onClick=${() => { setDays(String(guess)); setTouched(false); }}>${guess}일로 맞추기</button>` : ''}${H > 0 ? html`<p class="tb-fd-hours">${I('Clock', 12)}<span>작업 시간 <b>${fmtH(H)}</b> ÷ 8h ≈ ${tDays(H)}일</span>${n !== tDays(H) ? html`<button type="button" class="text-button" onClick=${() => { setDays(String(tDays(H))); setTouched(true); }}>${tDays(H)}일로 맞추기</button>` : ''}</p>` : ''}</div>
   </div>
   ${cost && html`<div class="tb-fd-row tb-fd-cost"><label for="tb-final-c">비용<small>선택</small></label><div class="tb-fd-costbox"><${CostInput} id="tb-final-c" value=${costV} label="프로젝트 비용" disabled=${cost.err === 'rules'} onCommit=${v => { costRef.current = v; setCostV(v); }} />${cost.err === 'rules' ? html`<p class="tb-cost-calc warn">Firebase 규칙에서 이현성 줄에 'P'를 넣으면 저장돼요</p>` : costV > 0 ? html`<p class="tb-cost-calc">${costFormula(costV, {h: H, d: ok ? n : 0, perH: H > 0 ? costV / H : 0, perD: ok && n > 0 ? costV / n : 0})}</p>` : html`<p class="tb-cost-calc muted">적으면 완료 KPI에서 시간당 · 1일당 · 사람별 몫을 계산해요</p>`}<${CostMemo} id="tb-final-cm" value=${note0} disabled=${cost.err === 'rules'} label="비용 메모" onCommit=${t => { noteRef.current = t; }} /></div></div>`}
   <div class="tb-fd-row top"><span class="tb-fd-label">딜레이 사유${late > 0 ? html`<em>${late}일 늦음</em>` : html`<small>선택</small>`}</span>
    <div class="tb-fd-delay"><div class="tb-fd-chips">${WORK_DELAYS.map(k => html`<button type="button" key=${k} aria-pressed=${tags.includes(k)} onClick=${() => toggleTag(k)}>${k}</button>`)}</div><input type="text" maxLength="300" aria-label="딜레이 사유" placeholder=${late > 0 ? '늦어진 이유를 짧게 (예: 원고 회신이 3일 늦음)' : '늦어진 게 있으면 짧게'} value=${delay} onInput=${e => setDelay(e.target.value)} />${subNotes.length ? html`<div class="tb-fd-subnotes"><div class="tb-fd-subnotes-head"><small>세부 업무 특이사항 ${subNotes.length}개</small><button type="button" class="text-button" onClick=${pullNotes}>사유에 옮기기</button></div><ul>${subNotes.map(c => { const p = noteParts(c.note); return html`<li key=${c.id}><b>${c.text}</b>${tlSum(c.time_log) ? html`<i>${fmtH(tlSum(c.time_log))}</i>` : ''}${p.tags.map(k => html`<em key=${k}>${k}</em>`)}${p.text ? html`<span>${p.text}</span>` : ''}</li>`; })}</ul></div>` : ''}</div>
   </div>
   <div class="tb-fd-row top"><label for="tb-final-m">히스토리 메모<small>선택</small></label><textarea id="tb-final-m" rows="3" maxLength="2000" placeholder="진행하면서 있었던 일, 다음에 참고할 점" value=${note} onInput=${e => setNote(e.target.value)}></textarea></div>
   <div class="tb-final-acts"><p class="tb-final-lock">${I('Lock', 12)}이현성에게만 보여요</p><button type="button" class="secondary-button" onClick=${onCancel}>취소</button><button class="primary-button" disabled=${!ok}>${I('Check', 15)}${mode === 'done' ? '완료하기' : '저장'}</button></div>
  </form>
 <//>`;
}
// 기록 한 줄(완료 탭 · 상세, 사용자 '시작일, 마감일, 실제 작업일 5일'): '시작 10.22 · 종료 11.5 · 실제 작업 5일'.
// 프로젝트 한눈에(11-10, 사용자 '총 몇 시간 됐는지 · 시작과 마감 · 비용 · 누가 참여했는지 · 얼마나 기여했는지 잘 보이게').
// 참여 = 시간을 적은 사람 + 담당 + 세부 업무 실무자. 기여 = 그 사람 시간 ÷ 전체 시간(시간이 있을 때만), 몫 = 비용 × 기여.
const pjColor = n => { const i = teamNames().indexOf(n); return i >= 0 ? RC_COLORS[i % RC_COLORS.length] : '#a0abc0'; };
const pjSplit = vals => {
 const tot = vals.reduce((a, b) => a + (b > 0 ? b : 0), 0); if (!(tot > 0)) return vals.map(() => 0);
 const raw = vals.map(v => ((v > 0 ? v : 0) / tot) * 100), fl = raw.map(Math.floor); let left = 100 - fl.reduce((a, b) => a + b, 0);
 raw.map((v, i) => [v - fl[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0 && vals[i] > 0) { fl[i]++; left--; } });
 return fl;
};
const pjPeople = (x, by = hoursBy(x)) => {
 const subs = x.checklist || [], set = new Set(), order = teamNames(), rank = n => { const i = order.indexOf(n); return i < 0 ? 99 : i; };
 Object.keys(by).forEach(n => { if (by[n] > 0) set.add(n); });
 teamList(x.assignee).forEach(n => set.add(n));
 subs.forEach(c => checkPeople(c).forEach(n => set.add(n)));
 return [...set].filter(Boolean).map(n => ({name: n, h: by[n] || 0, subs: subs.filter(c => checkPeople(c).includes(n)).length})).sort((a, b) => b.h - a.h || b.subs - a.subs || rank(a.name) - rank(b.name));
};
const pcTxt = (v, h) => (h > 0 && !v ? '<1%' : `${v}%`);
const PjBar = ({ps}) => { const tot = ps.reduce((a, p) => a + (p.h > 0 ? p.h : 0), 0); return tot > 0 ? html`<span class="pj-bar" aria-hidden="true">${ps.filter(p => p.h > 0).map(p => html`<i key=${p.name} style=${{width: `${(p.h / tot) * 100}%`, background: pjColor(p.name)}}></i>`)}</span>` : ''; };
// 사람 줄(완료 KPI 프로젝트): 색 점 · 이름 · 시간 · 기여 % · 몫.
function PjWho({x, by = hoursBy(x), amt = 0}) {
 const ps = pjPeople(x, by), H = ps.reduce((a, p) => a + p.h, 0), pc = pjSplit(ps.map(p => p.h));
 if (!ps.length) return '';
 return html`<div class="pj-wholine">${H ? html`<${PjBar} ps=${ps} />` : ''}<span class="pj-names">${ps.map((p, i) => html`<span class="pj-p" key=${p.name}><i style=${{background: pjColor(p.name)}}></i>${p.name}${H ? html`<b>${fmtH(p.h)}</b><em>${pcTxt(pc[i], p.h)}</em>${amt > 0 && p.h > 0 ? html`<u>${wonText((amt * p.h) / H)}</u>` : ''}` : ''}</span>`)}</span>${x.work_days ? html`<small>실제 작업 ${fmtDays(x.work_days)}</small>` : ''}</div>`;
}
// 완료 줄 · 상세 요약 칸(11-10, 사용자 '레이아웃도 이쁘게'): 기간(시작 → 종료 · 마감 · 늦음) | 총 작업 시간 | 실제 작업일 | 참여 · 기여 | 비용(이현성만).
// 칸마다 이름(작게) → 값(굵게) → 보조(작게). 칸 폭은 줄마다 같아서 완료 목록에서 위아래로 줄이 맞는다. 좁으면 칸이 다음 줄로 넘어간다.
function ProjStrip({x, kit = null, busy = false, onOpen = null}) {
 const by = hoursBy(x), ps = pjPeople(x, by), H = ps.reduce((a, p) => a + p.h, 0), pc = pjSplit(ps.map(p => p.h)), late = workLate(x), amt = kit ? costAmt(kit.costs, x) : 0, memo = kit ? costMemo(kit.costs, x) : '';
 const cell = (cls, ic, label, value, sub = '', subCls = '') => html`<span class=${cx('pj-cell', cls)}><small class="pj-lab">${I(ic, 12)}${label}</small><b class="pj-val">${value}</b>${sub ? html`<small class=${cx('pj-sub', subCls)}>${sub}</small>` : ''}</span>`;
 const body = html`
  ${cell('pj-period', 'CalendarDays', '기간', `${shortDate(workStartOf(x))} → ${shortDate(workEndOf(x))}`, (x.due ? `마감 ${shortDate(x.due)} · ${late > 0 ? `${late}일 늦음` : '제때'}${dueMoves(x).length ? ` · 조정 ${dueMoves(x).length}번` : ''}` : '마감 없음') + (roundNow(x) > 1 ? ` · ${roundNow(x)}차까지` : ''), x.due ? (late > 0 ? 'late' : 'ok') : '')}
  ${cell(cx('pj-time', !H && 'none'), 'Clock', '총 작업 시간', H ? fmtH(H) : '기록 없음', H ? `≈ ${fmtDays(tDays(H))} (8h = 1일)` : '')}
  ${cell(cx('pj-days', !x.work_days && 'none', !x.work_days && H > 0 && 'est'), 'CalendarClock', '실제 작업일', x.work_days ? fmtDays(x.work_days) : H ? `≈ ${fmtDays(tDays(H))}` : '적기 전', x.work_days ? '' : H ? '시간 ÷ 8h' : '')}
  <span class="pj-cell pj-who"><small class="pj-lab">${I('Users', 12)}참여 · 기여</small>${ps.length ? html`<span class="pj-names">${ps.slice(0, 5).map((p, i) => html`<span class="pj-p" key=${p.name}><i style=${{background: pjColor(p.name)}}></i>${p.name}${H && p.h > 0 ? html`<em>${pcTxt(pc[i], p.h)}</em>` : ''}</span>`)}${ps.length > 5 ? html`<small>외 ${ps.length - 5}명</small>` : ''}</span>${H ? html`<${PjBar} ps=${ps} />` : ''}` : html`<b class="pj-val">-</b>`}</span>
  ${kit ? cell(cx('pj-cost', !amt && 'none'), 'Wallet', '비용', amt ? wonText(amt) : '미입력', [amt && H ? `시간당 ${wonText(amt / H)}` : '', memo.length > 24 ? `${memo.slice(0, 24)}…` : memo].filter(Boolean).join(' · ')) : ''}`;
 return onOpen ? html`<button type="button" class=${cx('pj-strip pj-panel btn', !x.work_days && 'none')} disabled=${busy} title="최종 완료 기록 · 누르면 고치기" onClick=${onOpen}>${body}<span class="pj-edit" aria-hidden="true">${I('Pencil', 12)}</span></button>` : html`<div class="pj-strip pj-panel">${body}</div>`;
}
// 완료 줄 제목 옆 표시: 딜레이 · 히스토리 메모(최종 완료 기록에 적은 것).
const pjFlags = x => { const dl = workDelayText(x); return html`${x.work_days && dl ? html`<em class="pj-delay" title=${`딜레이: ${dl}`}>딜레이</em>` : ''}${x.work_note ? html`<span class="pj-note" title=${`히스토리: ${x.work_note.slice(0, 160)}`}>${I('NotebookPen', 12)}메모</span>` : ''}`; };
// 최종 완료 창 맨 위: 기간 · 총 작업 시간 · 실제 작업일 · 비용 칸 + 참여 · 기여(사람별 시간 고치기, 기여 %, 몫).
function PjHours({name, value, min = 0, onChange}) {
 const v = Number(value) || 0, set = n => onChange(String(Math.max(min, Math.min(999, Math.round((Number(n) || 0) * 2) / 2))));
 return html`<span class="pj-step" title=${min > 0 ? `세부 업무 · 날짜 칸에 적힌 ${fmtH(min)}보다 적게는 못 줄여요` : '이 업무에 쓴 시간 합계'}><button type="button" aria-label=${`${name} 1시간 빼기`} disabled=${v <= min} onClick=${() => set(v - 1)}>${I('Minus', 13)}</button><input type="number" inputmode="decimal" min=${min} max="999" step="0.5" aria-label=${`${name} 작업 시간`} value=${value} onInput=${e => onChange(e.target.value)} onBlur=${e => set(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } }} /><em>h</em><button type="button" aria-label=${`${name} 1시간 더하기`} onClick=${() => set(v + 1)}>${I('Plus', 13)}</button></span>`;
}
function FdBoard({x, start, end, pick, okDates, late, guess, days, people, hd, fixed, onHours, onAdd, cost, costV}) {
 const H = people.reduce((a, p) => a + p.h, 0), pc = pjSplit(people.map(p => p.h)), kitOn = !!cost, blocked = kitOn && cost.err === 'rules', addable = teamNames().filter(n => !people.some(p => p.name === n));
 const tile = (cls, ic, label, big, sub, subCls = '') => html`<div class=${cx('pj-tile', cls)}><small>${I(ic, 13)}${label}</small><b>${big}</b><span class=${subCls}>${sub}</span></div>`;
 return html`<section class="pj-board" aria-label="프로젝트 한눈에">
  <div class=${cx('pj-tiles', kitOn && 'four')}>
   ${tile('period', 'CalendarDays', '기간', pick ? '고르는 중' : okDates ? `${shortDate(start)} → ${shortDate(end)}` : '-', x.due ? `마감 ${shortDate(x.due)}${okDates ? (late > 0 ? ` · ${late}일 늦음` : ' · 안에 끝남') : ''}${dueMoves(x).length ? ` · 조정 ${dueMoves(x).length}번` : ''}` : '마감 없음', x.due && okDates ? (late > 0 ? 'late' : 'ok') : '')}
   ${tile(cx('time', !H && 'none'), 'Clock', '총 작업 시간', H ? fmtH(H) : '기록 없음', H ? `≈ ${fmtDays(tDays(H))} (8h = 1일)` : '아래 참여에서 사람별로 적어요')}
   ${tile(cx('days', !(days > 0) && 'none'), 'CalendarClock', '실제 작업일', days > 0 ? fmtDays(days) : '-', okDates ? `기간 ${guess}일 중` : '')}
   ${kitOn ? tile(cx('cost', !(costV > 0) && 'none'), 'Wallet', '비용', blocked ? '저장 전' : costV > 0 ? wonText(costV) : '미입력', blocked ? "규칙에 'P'를 넣으면 저장" : costV > 0 ? (H > 0 ? `시간당 ${wonText(costV / H)}` : '시간을 적으면 시간당') : '아래 비용 칸에 적어요') : ''}
  </div>
  <div class="pj-people">
   <div class="pj-people-head"><b>${I('Users', 14)}참여 · 기여</b><small>${H ? `기여 = 그 사람 시간 ÷ 전체 ${fmtH(H)}${kitOn && costV > 0 ? ' · 몫 = 비용 × 기여' : ''}` : '사람별 시간을 적으면 기여 비율이 계산돼요'}</small></div>
   ${H ? html`<${PjBar} ps=${people} />` : ''}
   <ul class=${cx('pj-rows', !kitOn && 'nocost', !H && 'noh')}>${people.map((p, i) => html`<li key=${p.name}>
    <span class="pj-name"><i style=${{background: pjColor(p.name)}}></i><b>${p.name}</b>${p.subs ? html`<small>세부 ${p.subs}</small>` : ''}</span>
    <${PjHours} name=${p.name} value=${hd[p.name]} min=${fixed[p.name] || 0} onChange=${v => onHours(p.name, v)} />
    <span class="pj-share">${H ? html`<span class="pj-share-bar"><i style=${{width: `${(p.h / H) * 100}%`, background: pjColor(p.name)}}></i></span><em>${pcTxt(pc[i], p.h)}</em>` : html`<em class="none">-</em>`}</span>
    ${kitOn ? html`<span class=${cx('pj-won', !(costV > 0 && H > 0 && p.h > 0) && 'none')}>${costV > 0 && H > 0 && p.h > 0 ? wonText((costV * p.h) / H) : '-'}</span>` : ''}
   </li>`)}</ul>
   ${addable.length ? html`<div class="pj-add"><small>참여 더하기</small>${addable.map(n => html`<button type="button" key=${n} onClick=${() => onAdd(n)}>${I('Plus', 12)}${n}</button>`)}</div>` : ''}
   <p class="pj-hint">여기서 고친 시간은 날짜 없이 이 업무 합계에 더해져요(세부 업무에 적힌 시간보다 적게는 못 줄임 · 월별 그달 시간에는 안 들어감).</p>
  </div>
 </section>`;
}
const workHead = x => `${teamMadeDay(x) ? `생성 ${shortDate(teamMadeDay(x))} · ` : ''}시작 ${shortDate(workStartOf(x))} · 종료 ${shortDate(workEndOf(x))} · `;
const workLine = x => `${workHead(x)}실제 작업 ${fmtDays(x.work_days)}`;
const workLate = x => (x.due && workEndOf(x) > x.due ? teamDayNum(workEndOf(x)) - teamDayNum(x.due) : 0);
const workDelayText = x => [...(x.work_delay_tags || []), x.work_delay].filter(Boolean).join(' · ');
// 완료(10-30 월별): 이번 달 완료부터, 달 칩(맨 앞 '전체' + 완료가 있는 달 + 이번 달)으로 지난 달. 담당 칩 숫자는 고른 달 기준, 달 칩 숫자는 고른 담당 기준.
// 이현성은 맨 앞 '월별 KPI' 태그로 KPI 요약을 본다(11-04).
function TeamDone({items, all = items, cmap, onOpen, onPatch, busy, isAdmin = false, onWork = null, cost = null}) {
 const [limit, setLimit] = useState(60), [month, setMonth] = useState(thisMonth), [who, setWho] = useState('all'), [kpi, setKpi] = useState(false);
 const names = teamNames(), mine = x => who === 'all' || teamHas(x, who);
 const kpiTag = isAdmin && html`<button type="button" class=${cx('dv-kpi-tag', kpi && 'on')} aria-pressed=${kpi} title="월별 KPI 요약 · 이현성에게만 보여요" onClick=${() => setKpi(v => !v)}>${I('TrendingUp', 13)}월별 KPI</button>`;
 if (kpi) return html`<section class="done-view"><${TeamKpi} items=${items} all=${all} cost=${cost} onOpen=${onOpen} onBack=${() => setKpi(false)} onMonth=${m => { setKpi(false); setMonth(m); setWho('all'); setLimit(60); }} /></section>`;
 const counts = {}; for (const x of items) if (mine(x)) { const k = doneMonth(x); counts[k] = (counts[k] || 0) + 1; }
 const inMonth = month === 'all' ? items : items.filter(x => doneMonth(x) === month), mLabel = month === 'all' ? '전체 기간' : monthLabel(month, true);
 const list = inMonth.filter(mine).sort((a, b) => doneAt(b).localeCompare(doneAt(a)));
 const late = list.filter(x => x.due && inSeoul(doneAt(x)) > x.due).length;
 // 작업일(이현성만): 적은 업무의 합계 · 평균, 아직 안 적은 수. 줄마다 'n일'(누르면 고치기) 또는 '작업일 적기'.
 // 11-09(사용자 '완료 KPI에서 작업 시간이 카운팅되고 그걸로 작업일을 나누면 됨'): 작업 시간 = 사람별 시간 합계, 작업일 = 적은 작업일, 없으면 시간 ÷ 8h.
 const hrs = x => hoursOf(x), eff = x => (x.work_days > 0 ? x.work_days : hrs(x) > 0 ? tDays(hrs(x)) : 0);
 const hSum = list.reduce((a, x) => a + hrs(x), 0), wd = list.filter(x => eff(x) > 0), wSum = wd.reduce((a, x) => a + eff(x), 0), wMiss = list.length - wd.length;
 const groups = []; list.slice(0, limit).forEach(x => { const d = inSeoul(doneAt(x)) || '날짜 없음'; const g = groups[groups.length - 1]; if (g && g.day === d) g.items.push(x); else groups.push({day: d, items: [x]}); });
 return html`<section class="done-view"><div class="dv-head"><div class="dv-left">${kpiTag}<${DoneMonths} counts=${counts} value=${month} onChange=${k => { setMonth(k); setLimit(60); }} /></div><div class="dv-who" role="group" aria-label="담당 필터">${[['all', '전체'], ...names.map(n => [n, n])].map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${who === v} onClick=${() => { setWho(v); setLimit(60); }}>${l}<span>${v === 'all' ? inMonth.length : inMonth.filter(x => teamHas(x, v)).length}</span></button>`)}</div></div>
  <p class="dv-sum"><strong>${mLabel}</strong><span>${who !== 'all' ? `${who} · ` : ''}완료 <b>${list.length}</b>건</span>${late ? html`<small>늦게 완료 ${late}건</small>` : ''}${onWork && hSum > 0 ? html`<small class="dv-wd dv-h" title="사람별 작업 시간 합계 · 이현성에게만 보여요">작업 시간 ${fmtH(hSum)}</small>` : ''}${onWork && wd.length > 0 ? html`<small class="dv-wd" title="적은 작업일, 없으면 작업 시간 ÷ 8h · 이현성에게만 보여요">작업일 ${fmtDays(wSum)} · 평균 ${fmtDays(Math.round(wSum / wd.length * 10) / 10)}</small>` : ''}${onWork && wMiss > 0 ? html`<small class="dv-wd miss" title="작업 시간도 작업일도 아직 없는 완료 업무">시간 · 작업일 없음 ${wMiss}건</small>` : ''}</p>
  ${!list.length && html`<p class="dv-empty">${month === 'all' ? '아직 완료한 업무가 없어요.' : month === thisMonth() ? '이번 달에 완료한 업무가 아직 없어요.' : `${mLabel}에 완료한 업무가 없어요.`}</p>`}${groups.map(g => html`<div class="pl-group dv-group" key=${g.day}><div class="pl-group-head"><span>${teamDay(g.day)}</span><small>${g.items.length}건</small></div>${g.items.map(x => { const pj = !!onWork, src = x.src_board && !cOnly(), title = html`<button type="button" class="dv-title" onClick=${() => onOpen(x.id)}><strong>${x.title}</strong>${!pj && x.due ? html`<span class="pl-date">${shortDate(x.due)} 마감${inSeoul(doneAt(x)) > x.due ? ' · 늦게 완료' : ''}</span>` : ''}</button>`; return html`<div class=${cx('dv-row', pj && 'has-pj')} key=${x.id}><span class="dv-check">${I('Check', 14)}</span><div class="dv-main">${pj ? html`<div class="dv-tline">${title}${pjFlags(x)}${src ? html`<span class="tag tb-src">${x.src_board}${x.topic_label ? ` · ${x.topic_label}` : ''}</span>` : ''}${cmap[x.id] ? html`<span class="tag">댓글 ${cmap[x.id]}</span>` : ''}</div>` : html`${title}<span class="pl-tags"><span class="tag">${teamWho(x.assignee)}</span>${src && html`<span class="tag tb-src">${x.src_board}${x.topic_label ? ` · ${x.topic_label}` : ''}</span>`}${cmap[x.id] ? html`<span class="tag">댓글 ${cmap[x.id]}</span>` : ''}</span>`}${pj ? html`<${ProjStrip} x=${x} kit=${cost} busy=${busy} onOpen=${() => onWork(x)} />` : ''}</div><span class="dv-time">${teamClock(doneAt(x))}</span><button type="button" class="dv-undo" disabled=${busy} onClick=${() => onPatch(x, {status: 'doing'}, '완료 취소')}>되돌리기</button></div>`; })}</div>`)}${list.length > limit && html`<button type="button" class="dv-more" onClick=${() => setLimit(l => l + 60)}>이전 완료 더 보기 (${list.length - limit}건)</button>`}</section>`;
}

function TeamDetail({focus = null, handoffFrom = null, item: x, comments, me, isAdmin, busy, onClose, onPatch, onChecklist, onComment, onEditComment, onDeleteComment, onMark, onRemove, onAddLink, onRemoveLink, onRefreshSource, onSendTo, onUnlink, onWork = null, cost = null}) {
 const [linkOpen, setLinkOpen] = useState(() => { try { return localStorage.getItem('ps.teamLinkOpen') === '1'; } catch { return false; } });
 const toggleLink = () => setLinkOpen(v => { try { localStorage.setItem('ps.teamLinkOpen', v ? '0' : '1'); } catch {} return !v; });
 const [full, setFull] = useState(false), [sendBoard, setSendBoard] = useState(''), startWho = useRef(handoffFrom !== null ? handoffFrom : x.assignee), [hoNote, setHoNote] = useState(''), [hoOpen, setHoOpen] = useState(false), [histAll, setHistAll] = useState(false), [hoAll, setHoAll] = useState(false);
 const whoChanged = startWho.current !== x.assignee && !!startWho.current;
 async function saveHandoff() { const note = hoNote.trim(); if (!note) return; const to = teamWho(x.assignee), from = whoChanged ? teamWho(startWho.current) : to; try { await onPatch(x, {handoffs: [...x.handoffs, {at: nowIso(), by: me.name, from, to, note: note.slice(0, 2000)}]}, from === to ? '인수인계 메모' : `인수인계 ${from} → ${to}`); startWho.current = x.assignee; setHoNote(''); setHoOpen(false); } catch {} }
 const lastHo = x.handoffs[x.handoffs.length - 1];
 // 링크모음에서 열었으면 그 링크가 있는 곳(링크 칩 · 설명 · 댓글)을 표시. 여기 없으면(원본 링크 등) '업무 자세히 보기' 버튼을 표시한다.
 const bodyRef = useRef(null);
 useLinkMark(bodyRef, focus && focus.url, '.tb-full-btn');
 useEffect(() => { if (x.src_board) onRefreshSource(x); }, [x.id]);
 const [issue, setIssue] = useState(x.issue), [note, setNote] = useState(x.issue_note), [text, setText] = useState(''), [editing, setEditing] = useState(null), [editText, setEditText] = useState('');
 useEffect(() => { setIssue(x.issue); setNote(x.issue_note); }, [x.id, x.issue, x.issue_note]);
 const names = teamNames(), canDelete = isAdmin || x.author_id === me.id;
 const saveIssue = () => onPatch(x, issue ? {issue, issue_note: note.trim().slice(0, 300), issue_at: nowIso(), issue_by: me.name} : {issue: '', issue_note: ''}, issue ? `특이사항 ${TEAM_ISSUES[issue]}` : '특이사항 해결');
 async function send(e) { e.preventDefault(); if (!text.trim()) return; try { await onComment(x, text); setText(''); } catch {} }
 const header = html`<div class="sheet-head tb-detail-head"><span class=${'tag ' + x.status}>${statuses[x.status]}</span>${x.src_board && !cOnly() && html`<span class="tag tb-src">${I('Link2', 12)}${x.src_board} 보드에서 ${x.history.length && /보냄|연결/.test(x.history[0].text) ? '연결' : '불러옴'}${x.topic_label ? ` · ${x.topic_label}` : ''}</span>`}${teamByMember(x) && html`<span class="tag tb-by">${x.author_name} 추가</span>`}</div>`;
 return html`<${Sheet} class="tb-detail" onClose=${onClose} header=${header}>
  <div class="tb-detail-body" ref=${bodyRef}>
   <${AutoText} class="tb-d-title" single value=${x.title} label="업무 제목" maxLength="150" disabled=${busy} onCommit=${v => onPatch(x, {title: v}, '제목 수정')} />
   <button type="button" class="tb-full-btn" onClick=${() => setFull(true)}>${I('NotebookPen', 15)}업무 자세히 보기<small>${[x.body || x.src_body ? '내용' : '', x.checklist.length ? `세부 업무 ${x.checklist.length}` : '', x.links.length + x.src_links.length ? `링크 ${x.links.length + x.src_links.length}` : ''].filter(Boolean).join(' · ') || '내용 · 세부 업무 · 링크'}</small>${I('ChevronRight', 15)}</button>
   <${AutoText} class="tb-d-body" value=${x.body} label="설명" placeholder="설명이나 요청 사항을 적어 주세요 (레퍼런스, 사이즈, 톤 등)" maxLength="6000" disabled=${busy} onCommit=${v => onPatch(x, {body: v}, '내용 수정')} />
   <div class="tb-fields">
    <div><span>담당</span><div class="tb-chips">${[['', '미배정'], ...names.map(n => [n, n]), ['모두', '셋 다']].map(([v, l]) => html`<button type="button" key=${l} class="chip" aria-pressed=${teamOn(x.assignee, v)} disabled=${busy} onClick=${() => { const n = teamToggle(x.assignee, v); if (n !== x.assignee) onPatch(x, {assignee: n}, n ? `담당 ${teamWho(n)}` : '담당 비움'); }}>${l}</button>`)}<small class="tb-multi-hint">여러 명 선택 가능</small></div></div>
    <div><span>마감</span><div class="tb-chips">${[['', '없음'], [today(), '오늘'], [offsetDate(today(), 1), '내일'], [offsetDate(today(), 2), '모레']].map(([v, l]) => html`<button type="button" key=${l} class="chip" aria-pressed=${x.due === v} disabled=${busy} onClick=${() => x.due !== v && onPatch(x, {due: v}, v ? `마감 ${shortDate(v)}` : '마감 지움')}>${l}</button>`)}<input type="date" class="chip-date" aria-label="마감일" value=${x.due} disabled=${busy} onChange=${e => onPatch(x, {due: e.target.value}, e.target.value ? `마감 ${shortDate(e.target.value)}` : '마감 지움')} /><b class=${cx('dday', x.status === 'hold' ? 'hold' : dDay(x.due).cls)}>${dDay(x.due).label}</b>${dueMoves(x).length ? html`<div class="tb-due-log"><span class="tb-due-first">${I('History', 12)}처음 마감 <b>${fdDay(dueFirst(x))}</b> · ${dueMoves(x).length}번 조정</span><ol>${dueMoves(x).map(h => html`<li key=${h.at}><span class="tb-due-mv">${shortDate(h.from)} → <b>${shortDate(h.to)}</b>${(n => html`<i class=${n < 0 ? 'early' : ''}>${n > 0 ? '+' : ''}${n}일</i>`)(teamDayNum(h.to) - teamDayNum(h.from))}</span>${dueWhy(h) ? html`<em class=${h.side}>${dueWhy(h)}</em>` : ''}${h.note ? html`<span class="tb-due-note">${h.note}</span>` : ''}<small>${h.by} · ${teamDay(inSeoul(h.at))}</small></li>`)}</ol></div>` : ''}</div></div>
    <div class="pjm-row"><span>실제 미팅일</span><${TeamMeetPanel} x=${x} busy=${busy} onPatch=${onPatch} inline=${true} /></div>
    <div class="tbr-row"><span>차수</span><${TeamRoundPanel} x=${x} busy=${busy} onPatch=${onPatch} /></div>
    <div><span>중요도</span><div class="tb-chips">${Object.entries(taskPriorities).map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${x.priority === v} disabled=${busy} onClick=${() => x.priority !== v && onPatch(x, {priority: v}, `중요도 ${l}`)}>${l}</button>`)}</div></div>
    <div><span>상태</span><div class="tb-chips">${Object.entries(statuses).map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${x.status === v} disabled=${busy} onClick=${() => x.status !== v && onPatch(x, {status: v}, `상태 ${l}`)}>${l}</button>`)}</div></div>
    ${x.status === 'todo' && html`<div><span>착수 예정</span><div class="tb-chips">${[['', '미정'], [today(), '오늘'], [offsetDate(today(), 1), '내일'], [offsetDate(today(), 2), '모레'], [mondayOf(offsetDate(today(), 7)), '다음 주']].map(([v, l]) => html`<button type="button" key=${l} class="chip" aria-pressed=${x.start_on === v} disabled=${busy} onClick=${() => x.start_on !== v && onPatch(x, {start_on: v}, v ? `착수 예정 ${shortDate(v)}` : '착수 예정 미정')}>${l}${l === '다음 주' ? html`<small class="tb-chip-sub">${shortDate(v)}</small>` : ''}</button>`)}<input type="date" class="chip-date" aria-label="착수 예정일" value=${x.start_on} disabled=${busy} onChange=${e => onPatch(x, {start_on: e.target.value}, e.target.value ? `착수 예정 ${shortDate(e.target.value)}` : '착수 예정 미정')} />${x.start_on && html`<b class=${cx('tb-start-tag', x.start_on < today() && 'late')}>${teamStartLabel(x)}</b>`}</div></div>`}
    ${(x.status === 'doing' || x.status === 'hold') && html`<div><span>시작일</span><div class="tb-chips"><button type="button" class="chip" aria-pressed=${x.start_on === today()} disabled=${busy} onClick=${() => x.start_on !== today() && onPatch(x, {start_on: today()}, `시작일 ${shortDate(today())}`)}>오늘</button><input type="date" class="chip-date" aria-label="시작일" value=${x.start_on} disabled=${busy} onChange=${e => onPatch(x, {start_on: e.target.value}, e.target.value ? `시작일 ${shortDate(e.target.value)}` : '시작일 비움')} />${!x.start_on && teamStartOf(x) && html`<small class="tb-start-auto">${shortDate(teamStartOf(x))}부터로 표시 중</small>`}</div></div>`}
    <div><span>진행률</span><div class="tb-chips">${[0, 25, 50, 75, 100].map(v => html`<button type="button" key=${v} class="chip" aria-pressed=${(x.progress || 0) === v} disabled=${busy || x.checklist.length > 0} title=${x.checklist.length ? '세부 업무 체크로 자동 계산돼요' : ''} onClick=${() => onPatch(x, {progress: v}, `진행률 ${v}%`)}>${v}%</button>`)}${![0, 25, 50, 75, 100].includes(x.progress || 0) && html`<b class="tb-pct">${x.progress}%</b>`}</div></div>
    ${cost && html`<div class="tb-cost-row"><span>비용</span><${CostField} x=${x} kit=${cost} /></div>`}
    ${onWork && x.status === 'done' && html`<div class="tb-work-row"><span>최종 완료</span><div class="tb-work"><${ProjStrip} x=${x} kit=${cost} />${x.work_days ? '' : html`<em class="tb-work-miss">작업일 입력 전</em>`}<button type="button" class="text-button" disabled=${busy} onClick=${() => onWork(x)}>${x.work_days ? '고치기' : '작업일 적기'}</button><small class="tb-work-lock">${I('Lock', 11)}이현성에게만 보여요</small>${x.work_days && workDelayText(x) ? html`<div class="tb-work-delay"><b>딜레이</b>${(x.work_delay_tags || []).map(k => html`<span key=${k} class="tag">${k}</span>`)}${x.work_delay ? html`<span>${x.work_delay}</span>` : ''}</div>` : ''}${x.work_note && html`<div class="tb-work-note"><b>히스토리</b><${TeamText} text=${x.work_note} /></div>`}${x.work_by && x.work_at ? html`<small class="tb-work-by">${x.work_by} · ${teamDay(inSeoul(x.work_at))} ${teamClock(x.work_at)} 기록</small>` : ''}</div></div>`}
   </div>
   <section class=${cx('tb-issue-box', x.issue && 'on ' + x.issue)}><div class="tb-issue-head"><strong>${I('AlertCircle', 15)}특이사항 보고</strong>${x.issue && html`<small>${x.issue_by}${x.issue_at ? ` · ${teamDay(inSeoul(x.issue_at))} ${teamClock(x.issue_at)}` : ''}</small>`}</div>
    <div class="tb-chips">${[['', '없음'], ...Object.entries(TEAM_ISSUES)].map(([v, l]) => html`<button type="button" key=${l} class=${cx('chip', v && 'issue-' + v)} aria-pressed=${issue === v} onClick=${() => setIssue(v)}>${l}</button>`)}</div>
    ${issue && html`<textarea class="tb-issue-note" rows="2" maxLength="300" placeholder="무엇 때문인지 짧게 적어 주세요 (예: 원본 이미지 해상도 부족, 피드백 대기)" value=${note} onInput=${e => setNote(e.target.value)}></textarea>`}
    ${(issue !== x.issue || (issue && note !== x.issue_note)) && html`<button type="button" class="primary-button tb-issue-save" disabled=${busy} onClick=${saveIssue}>${issue ? '특이사항 보고하기' : '특이사항 해결로 바꾸기'}</button>`}
   </section>
   <section class="tb-links"><h3>${I('Link2', 15)}링크 <span>${x.links.length}</span></h3><${LinkChips} links=${x.links} editable=${true} busy=${busy} max=${20} addLabel="링크 공유" idPrefix=${'tbl-' + x.id} meta=${l => `${cSeenName(l.shared_by) ? cSeenName(l.shared_by) + ' 공유 · ' : ''}${l.url}`} onAdd=${l => onAddLink(x, l)} onRemove=${i => onRemoveLink(x, i)} /></section>
   ${!x.checklist.length && x.src_checks.length > 0 && !cOnly() && html`<button type="button" class="tb-pull-wide" disabled=${busy} onClick=${() => pullSrcChecks(x, onPatch)}>${I('ListChecks', 15)}${x.src_board} 원본 세부 업무 ${x.src_checks.length}개 가져오기</button>`}
   <${Checklist} item=${x} editable=${true} busy=${busy} onAct=${onChecklist} />
   ${isAdmin && html`<section class=${cx('tb-send', linkOpen && 'open')}><button type="button" class="tb-send-toggle" aria-expanded=${linkOpen} onClick=${toggleLink}>${I('ArrowUpRight', 15)}<b>다른 보드 연결</b><small>${[x.src_board ? `${x.src_board} 원본 연결됨` : '', ...x.out_links.map(o => o.board + ' 보드로 보냄')].filter(Boolean).join(' · ') || '연결 없음'}</small>${I(linkOpen ? 'ChevronUp' : 'ChevronDown', 15)}</button>${linkOpen && html`<div class="tb-send-body">
    <h3>보내기</h3>
    <div class="tb-chips">${['A', 'B'].map(b => { const done = linkVisOf(x).includes(b); return html`<button type="button" key=${b} class="chip" aria-pressed=${sendBoard === b} disabled=${busy || done} title=${done ? '이 보드에는 이미 연결된 업무가 보여요' : ''} onClick=${() => setSendBoard(sendBoard === b ? '' : b)}>${b} 보드 : ${b === 'A' ? '권중선' : '정규진'}${done ? ' · 연결됨' : ''}</button>`; })}</div>
    ${sendBoard && html`<div class="tb-send-who"><span>${sendBoard} 보드에서 담당</span>${[['me', '이현성'], ['partner', sendBoard === 'A' ? '권중선' : '정규진'], ['both', '함께']].map(([v, l]) => { const dup = boardsSeen(sendBoardOf(sendBoard, v)).find(b => linkVisOf(x).includes(b)); return html`<button type="button" key=${v} class="secondary-button" disabled=${busy || !!dup} title=${dup ? `이현성 혼자 업무는 A·B 공통이라 ${dup} 보드에 같은 업무가 두 번 보여요` : ''} onClick=${async () => { try { await onSendTo(x, sendBoard, v); setSendBoard(''); } catch {} }}>${l}로 보내기</button>`; })}</div>`}
    ${x.out_links.length > 0 && html`<ul class="tb-out">${x.out_links.map(o => html`<li key=${o.id}>${I('Link2', 13)}${o.board} 보드 : ${o.board === 'A' ? '권중선' : '정규진'}에 보냄${o.at ? ` · ${teamDay(inSeoul(o.at))}` : ''}<button type="button" class="text-button" disabled=${busy} onClick=${() => onUnlink(x, o.id)}>연결 끊기</button></li>`)}</ul>`}<small>연결된 업무는 상태 · 마감 · 시작일 · 중요도 · 세부 업무 · 진행률이 양쪽 같이 바뀌어요(이현성 화면이 열려 있을 때 맞춰져요). 양쪽에서 같은 항목을 동시에 바꾸면 디자인팀 보드 기준이에요. 연결을 끊으면 따로 움직여요.</small>
    ${x.src_board && html`<p class="tb-src-line">${I('Link2', 13)}${x.src_board} 보드 원본: <strong>${x.src_title}</strong>${isAdmin ? html` · 진행 상황이 ${x.src_board} 보드 원본에도 표시돼요<button type="button" class="text-button tb-unlink" disabled=${busy} onClick=${() => onUnlink(x, 'src')}>연결 끊기</button>` : ''}</p>`}</div>`}</section>`}
   ${!isAdmin && !cOnly() && x.src_board && html`<p class="tb-src-line">${I('Link2', 13)}${x.src_board} 보드 원본: <strong>${x.src_title}</strong></p>`}
   <section class="tb-comments"><h3>${I('MessageCircle', 15)}댓글 · 보고 <span>${comments.length}</span></h3>
    ${comments.map(c => html`<article class="update" key=${c.id}><${Av} name=${personName(c.author_name)} mini /><div><div class="update-meta"><strong>${personName(c.author_name)}</strong><small>${teamDay(inSeoul(c.created_at))} ${teamClock(c.created_at)}${c.edited_at ? ' · 수정됨' : ''}</small>${!cPerson(c.author_name) ? abNote() : ''}${c.author_id === me.id && editing !== c.id && html`<span class="tb-c-tools"><button type="button" class="text-button" onClick=${() => { setEditing(c.id); setEditText(c.body); }}>수정</button><button type="button" class="text-button" onClick=${() => onDeleteComment(c)}>삭제</button></span>`}</div>${editing === c.id ? html`<form class="tb-c-edit" onSubmit=${async e => { e.preventDefault(); try { await onEditComment(c, editText); setEditing(null); } catch {} }}><textarea rows="2" value=${editText} onInput=${e => setEditText(e.target.value)}></textarea><div><button type="button" class="secondary-button" onClick=${() => setEditing(null)}>취소</button><button class="primary-button" disabled=${busy || !editText.trim()}>저장</button></div></form>` : html`<${TeamText} text=${c.body} />`}<${TeamMarks} c=${c} me=${me} onMark=${onMark} /></div></article>`)}
    <form class="tb-c-add" onSubmit=${send}><textarea rows="2" maxLength="3000" placeholder="진행 상황, 질문, 시안 링크 등을 남겨 주세요" value=${text} onInput=${e => setText(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e); }}></textarea><button class="primary-button" disabled=${busy || !text.trim()}>${I('Send', 14)}남기기</button></form>
   </section>
   <${TeamHistory} x=${x} />
   <p class="tb-meta">${teamMeta(x)}</p>
   ${canDelete && html`<button type="button" class="text-button tb-delete" disabled=${busy} onClick=${() => onRemove(x)}>${I('Trash2', 14)}업무 지우기</button>`}
  </div>
  ${full && html`<${TeamFull} focus=${focus} x=${x} comments=${comments} busy=${busy} onClose=${() => setFull(false)} onChecklist=${onChecklist} onAddLink=${onAddLink} onRemoveLink=${onRemoveLink} onPatch=${onPatch} />`}
 <//>`;
}

// 업무 자세히 보기: 내용 · 세부 업무 · 레퍼런스 링크(직접 공유 + A 원본 + 글·댓글 속 주소)를 한 화면에.
// 업무 자세히 보기의 '세부 업무'는 실무 세부 업무(checklist) 하나로 쓴다(10-21). 예전 '요청 세부 업무'(spec)는 남은 것만 '처음 요청 항목'으로.
const teamNormText = t => String(t || '').replace(/\s+/g, ' ').trim();
const specLeftOf = x => { const have = new Set(x.checklist.map(c => teamNormText(c.text))); return x.spec.filter(s => teamNormText(s.text) && !have.has(teamNormText(s.text))); };
const pullSrcChecks = (x, onPatch) => { const list = normChecklist(x.src_checks).map(c => ({...c, id: newCheckId()})); return onPatch(x, {checklist: list, progress: checkStat({checklist: list}).pct}, `원본 세부 업무 ${list.length}개 가져옴`); };
// 업무 기록: 날짜별로 묶고, 같은 사람이 10분 안에 같은 항목을 여러 번 바꾸면 '처음 → 마지막' 한 줄로 합친다.
const HIST = {assign: ['UserRound', '담당'], status: ['Check', '상태'], due: ['CalendarClock', '마감'], priority: ['Flag', '중요도'], progress: ['Gauge', '진행률'], check: ['ListChecks', '세부 업무'], spec: ['NotebookPen', '처음 요청'], start: ['CalendarDays', '시작일'], issue: ['AlertCircle', '특이사항'], handoff: ['MoveRight', '인수인계'], link: ['Link2', '링크'], title: ['Pencil', '제목'], body: ['NotebookPen', '설명'], create: ['Plus', '등록'], sync: ['RefreshCw', '보드 연동'], meet: ['MessagesSquare', '실제 미팅일'], round: ['Layers3', '차수']};
function TeamHistory({x}) {
 const [all, setAll] = useState(false), [memo, setMemo] = useState({});
 const merged = [];
 const hide = cOnly();
 for (const h0 of x.history) {
  let h = h0;
  // 디자이너 화면: 보드 연동 줄은 빼고, A·B에서 바뀐 것은 이현성으로, A·B에서 불러오거나 보낸 것은 '등록'으로(10-16).
  if (hide) {
   if (h.kind === 'sync') continue;
   h = {...h, by: cBy(String(h.by || '').split(' · ')[0])};
   if (h.kind === 'create' || /^[AB] 보드에서 (불러옴|보냄)/.test(String(h.text || ''))) h = {...h, kind: 'create', text: '등록'};
   else { h = {...h, text: String(h.text || '').replace('원본 세부 업무', '처음 요청 세부 업무')}; if ([h.text, h.from, h.to].some(v => v && AB_TRACE.test(String(v)))) continue; }
  }
  const kind = h.kind || (/^인수인계/.test(h.text) ? 'handoff' : /^담당/.test(h.text) ? 'assign' : /^상태/.test(h.text) ? 'status' : /^마감/.test(h.text) ? 'due' : /^중요도/.test(h.text) ? 'priority' : /^진행률/.test(h.text) ? 'progress' : /세부 업무/.test(h.text) ? 'check' : /^특이사항/.test(h.text) ? 'issue' : /링크/.test(h.text) ? 'link' : /^(등록|A 보드에서 불러옴)/.test(h.text) ? 'create' : '');
  const e = {...h, kind}, last = merged[merged.length - 1];
  if (last && ['assign', 'status', 'due', 'priority', 'progress'].includes(kind) && last.kind === kind && last.by === e.by && e.from !== null && last.from !== null && Date.parse(e.at) - Date.parse(last.at) < 600000) { last.to = e.to; last.at = e.at; last.n = (last.n || 1) + 1; }
  else merged.push(e);
 }
 const noteOf = h => h.note || ((x.handoffs || []).find(o => Math.abs(Date.parse(o.at) - Date.parse(h.at)) < 10000) || {}).note || '';
 const rows = merged.reverse().filter(h => !(h.from !== null && h.to !== null && h.from === h.to && h.kind !== 'handoff')), shown = all ? rows : rows.slice(0, 10);
 const groups = []; shown.forEach(h => { const d = inSeoul(h.at); const g = groups[groups.length - 1]; if (g && g.day === d) g.list.push(h); else groups.push({day: d, list: [h]}); });
 const detail = h => h.from !== null && h.to !== null ? (h.kind === 'handoff' && h.from === h.to ? html`<span class="th-val">담당 ${h.to}</span>` : html`<span class="th-val"><s>${h.from}</s><b>→</b><em>${h.to}</em></span>`) : html`<span class="th-val plain">${h.kind && HIST[h.kind] ? h.text.replace(new RegExp('^' + HIST[h.kind][1] + '\\s*'), '').replace(h.kind === 'meet' ? /^미팅\s*/ : /^$/, '') : h.text}</span>`;
 return html`<section class="tb-history"><h3>${I('History', 15)}기록 <span>${rows.length}</span></h3>
  ${!rows.length ? html`<p class="tb-none">아직 기록이 없어요. 이제부터 바뀐 내용이 여기에 쌓여요.</p>` : groups.map(g => html`<div class="th-day" key=${g.day}><div class="th-date">${teamDay(g.day)}</div><ul>${g.list.map((h, i) => { const meta = HIST[h.kind] || ['Pencil', '변경'], note = h.kind === 'handoff' ? noteOf(h) : ''; return html`<li key=${h.at + i} class=${'th-' + (h.kind || 'etc')}>
   <time>${teamClock(h.at)}</time><span class="th-ico">${I(meta[0], 13)}</span><span class="th-label">${meta[1]}</span>${detail(h)}${h.n > 1 ? html`<small class="th-n">${h.n}번 바꿈</small>` : ''}${note && html`<button type="button" class=${cx('th-memo', memo[h.at] && 'on')} title="인수인계 메모 보기" onClick=${() => setMemo(m => ({...m, [h.at]: !m[h.at]}))}>${I('NotebookPen', 13)}메모</button>`}<span class="th-by">${h.by}</span>
   ${note && memo[h.at] && html`<div class="th-note"><${TeamText} text=${note} /></div>`}
  </li>`; })}</ul></div>`)}
  ${rows.length > 10 && html`<button type="button" class="text-button th-more" onClick=${() => setAll(v => !v)}>${all ? '접기' : `전체 ${rows.length}건 보기`}</button>`}
 </section>`;
}
function TeamFull({focus = null, x, comments, busy, onClose, onChecklist, onAddLink, onRemoveLink, onPatch}) {
 const d = dDay(x.due), st = checkStat(x), srcSt = checkStat({checklist: x.src_checks});
 const bodyRef = useRef(null);
 useLinkMark(bodyRef, focus && focus.url, '');
 const known = new Set([...x.links, ...x.src_links].map(l => l.url));
 const found = []; const push = (url, from, at) => { if (!known.has(url)) { known.add(url); found.push({url, from, at}); } };
 teamUrlsIn(x.body).forEach(u => push(u, '설명', x.created_at)); teamUrlsIn(x.src_body).forEach(u => push(u, cOnly() ? '처음 요청 내용' : `${x.src_board || 'A'} 원본 설명`, ''));
 comments.forEach(c => teamUrlsIn(c.body).forEach(u => push(u, `${personName(c.author_name)} 댓글`, c.created_at)));
 const linkRow = (l, sub, i, removable) => html`<li key=${l.url + i}><a href=${safeLink(l.url)} target="_blank" rel="noreferrer">${I('Link2', 14)}<span><strong>${l.label || linkName(l)}</strong><small>${sub}</small></span>${I('ArrowUpRight', 14)}</a>${removable && html`<button type="button" class="link-chip-x" aria-label="링크 빼기" title="링크 빼기" disabled=${busy} onClick=${() => onRemoveLink(x, i)}>${I('X', 12)}</button>`}</li>`;
 const srcOnly = x.src_links.filter(l => !x.links.some(k => k.url === l.url)), linkCount = x.links.length + srcOnly.length + found.length;
 // 내용은 칸을 떠나면(Esc 포함) 저장된다. 저장되면 잠깐 '저장했어요'.
 const [savedAt, setSavedAt] = useState(0);
 useEffect(() => { if (!savedAt) return; const t = setTimeout(() => setSavedAt(0), 3000); return () => clearTimeout(t); }, [savedAt]);
 const left = specLeftOf(x);
 async function moveLeft() { try { await onChecklist(x, {type: 'add', texts: left.map(s => s.text.slice(0, 200))}); await onPatch(x, {spec: []}, `처음 요청 항목 ${left.length}개를 세부 업무로`); } catch {} }
 return html`<${Dialog} class="tb-full" title=${x.title} onClose=${onClose}>
  <div class="tb-full-meta"><span class=${'tag ' + x.status}>${statuses[x.status]}</span><span class="tag">담당 ${teamWho(x.assignee)}</span><span class=${cx('dday', x.status === 'hold' ? 'hold' : d.cls)}>${x.due ? `${shortDate(x.due)} 마감 · ${d.label}` : '마감 없음'}</span>${x.priority !== 'share' && html`<span class=${'tag priority-tag ' + x.priority}>${taskPriorities[x.priority]}</span>`}<span class="tb-full-pct"><i><b style=${`width:${x.progress || 0}%`}></b></i>${x.progress || 0}%</span>${x.issue && html`<span class=${'tag tb-issue ' + x.issue}>${TEAM_ISSUES[x.issue]}${x.issue_note ? ` · ${x.issue_note}` : ''}</span>`}</div>
  <div class="tb-full-body" ref=${bodyRef}>
   <section><h3>내용${savedAt ? html`<small class="tb-saved">${I('Check', 12)}저장했어요</small>` : ''}</h3><${AutoText} class="tb-d-body tb-full-edit" value=${x.body} label="내용" placeholder="요청 내용 · 레퍼런스 · 사이즈 · 톤 등을 적어 주세요" maxLength="6000" disabled=${busy} onCommit=${async v => { await onPatch(x, {body: v}, '내용 수정'); setSavedAt(Date.now()); }} />
    ${x.src_board && x.src_body && x.src_body.trim() !== x.body.trim() && html`<div class="tb-full-src"><h4>${I('Link2', 13)}${cOnly() ? '처음 요청 내용' : `${x.src_board} 보드 원본 내용`}</h4><${TeamText} text=${x.src_body} /></div>`}</section>
   <section class="tb-full-checks"><${Checklist} item=${x} editable=${true} busy=${busy} onAct=${onChecklist} />
    ${left.length > 0 && html`<div class="tb-full-left"><div class="tb-full-left-head">${I('NotebookPen', 13)}<b>처음 요청 항목</b><small>세부 업무에 없는 ${left.length}개</small><span class="tb-full-left-acts"><button type="button" class="tb-pull" disabled=${busy} onClick=${moveLeft}>세부 업무로 넣기</button><button type="button" class="text-button" disabled=${busy} onClick=${() => onPatch(x, {spec: []}, '처음 요청 항목 지움')}>지우기</button></span></div><ul>${left.map(s => html`<li key=${s.id}>${s.text}</li>`)}</ul></div>`}
    ${x.src_checks.length > 0 && !x.checklist.length && html`<div class="tb-full-src"><h4>${I('Link2', 13)}${cOnly() ? '처음 요청 세부 업무' : `${x.src_board} 보드 원본 세부 업무`} <span>${srcSt.done}/${srcSt.total}</span><button type="button" class="tb-pull" disabled=${busy} onClick=${() => pullSrcChecks(x, onPatch)}>세부 업무로 가져오기</button></h4><ul class="tb-src-checks">${x.src_checks.map(c => html`<li key=${c.id} class=${cx(c.done && 'done')}><span class="check-box">${c.done ? I('Check', 11) : ''}</span>${c.text}${!c.done && c.pct ? html`<small>${c.pct}%</small>` : ''}</li>`)}</ul></div>`}</section>
   <section><h3>링크 <span>${linkCount}</span></h3>
    <ul class="tb-full-links">${x.links.map((l, i) => linkRow(l, `${cSeenName(l.shared_by) ? cSeenName(l.shared_by) + ' 공유' : '공유한 링크'}${l.shared_at ? ` · ${teamDay(inSeoul(l.shared_at))}` : ''} · ${l.url}`, i, true))}${srcOnly.map((l, i) => linkRow(l, `${cOnly() ? '처음 요청 링크' : `${x.src_board || 'A'} 보드 원본`} · ${l.url}`, 'src' + i, false))}${found.map((f, i) => linkRow({url: f.url, label: ''}, `${f.from}에서${f.at ? ` · ${teamDay(inSeoul(f.at))}` : ''}`, 'f' + i, false))}</ul>
    ${!linkCount && html`<p class="tb-none">아직 공유된 링크가 없어요.</p>`}
    <${LinkChips} links=${[]} editable=${true} busy=${busy} max=${20} addLabel="링크 공유" idPrefix=${'tbf-' + x.id} onAdd=${l => onAddLink(x, l)} onRemove=${() => {}} /></section>
  </div>
 <//>`;
}

function TeamImport({existing, busy, onClose, onImport, onCreate}) {
 const [newTitle, setNewTitle] = useState('');
 const [state, setState] = useState({loading: true, rows: [], topics: [], error: ''}), [topic, setTopic] = useState('all'), [picked, setPicked] = useState(new Set()), [assignee, setAssignee] = useState(''), [showDone, setShowDone] = useState(false);
 useEffect(() => { (async () => {
  try {
   if (!window.PS_READ_BOARD) throw new Error('이 화면에서는 A 보드를 읽을 수 없어요.');
   const r = await window.PS_READ_BOARD('A'); const tname = Object.fromEntries(r.topics.map(t => [t.id, t.name]));
   const rows = r.items.filter(d => d.kind === 'task' && (d.home || 'A') === 'A').map(d => ({id: d.id, title: String(d.title || ''), body: String(d.body || ''), due: String(d.due || ''), priority: priorities[d.priority] ? d.priority : 'share', status: statuses[d.status] ? d.status : 'todo', progress: Math.max(0, Math.min(100, Math.round(Number(d.progress) || 0))), start_on: DATE_RE.test(d.start_on || '') ? d.start_on : '', done_at: String(d.done_at || ''), assignee: personName(d.assignee || '함께'), topic_id: String(d.topic_id || ''), topic: tname[d.topic_id] || '', checklist: normChecklist(d.checklist), links: teamLinks(d.links), created_at: String(d.created_at || ''), linked: !!(d.c_link && d.c_link.id)})).sort(teamByDue);
   setState({loading: false, rows, topics: r.topics.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)), error: ''});
  } catch (e) { console.error('import read', e); setState({loading: false, rows: [], topics: [], error: friendlyError(e)}); }
 })(); }, []);
 const taken = r => existing.has(r.id) || r.linked;
 const pool = state.rows.filter(r => (showDone || r.status !== 'done') && (topic === 'all' || (topic === 'none' ? !r.topic : r.topic_id === topic)));
 const avail = pool.filter(r => !taken(r));
 const toggle = id => setPicked(p => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
 const chosen = state.rows.filter(r => picked.has(r.id) && !taken(r));
 const names = teamNames();
 return html`<${Dialog} class="tb-import" title="A 보드에서 불러오기" description="A 보드 업무를 디자인팀 오더로 가져와요. 원본은 A에 그대로 남고, 디자인팀 진행 상황이 원본에 표시돼요." onClose=${onClose}>
  ${state.loading ? html`<div class="loading">${I('Loader2', 20, {class: 'spin'})}A 보드 업무를 읽는 중이에요.</div>` : state.error ? html`<p class="form-error">${state.error}</p>` : html`<${Fragment}>
   <form class="tb-imp-new" onSubmit=${async e => { e.preventDefault(); const t = newTitle.trim(); if (!t || busy) return; try { await onCreate({title: t.slice(0, 150), assignee}); setNewTitle(''); } catch {} }}>${I('Plus', 15)}<input maxLength="150" placeholder="A에 없는 업무는 여기서 바로 만들기 (담당은 아래에서 선택)" value=${newTitle} onInput=${e => setNewTitle(e.target.value)} /><button class="secondary-button" disabled=${busy || !newTitle.trim()}>만들기</button></form>
   <div class="tb-imp-filter"><div class="dv-who" role="group" aria-label="카테고리">${[['all', '전체'], ...state.topics.map(t => [t.id, t.name]), ['none', '미분류']].map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${topic === v} onClick=${() => setTopic(v)}>${l}<span>${state.rows.filter(r => (showDone || r.status !== 'done') && (v === 'all' || (v === 'none' ? !r.topic : r.topic_id === v))).length}</span></button>`)}</div><label class="tb-imp-done"><input type="checkbox" checked=${showDone} onChange=${e => setShowDone(e.target.checked)} />완료 포함</label></div>
   <div class="tb-imp-head"><label><input type="checkbox" checked=${avail.length > 0 && avail.every(r => picked.has(r.id))} disabled=${!avail.length} onChange=${e => setPicked(p => { const n = new Set(p); avail.forEach(r => e.target.checked ? n.add(r.id) : n.delete(r.id)); return n; })} />보이는 업무 모두 선택</label><small>${pool.length}건 중 불러올 수 있는 ${avail.length}건</small></div>
   <ul class="tb-imp-list">${!pool.length && html`<li class="tb-none pad">해당하는 업무가 없어요.</li>`}${pool.map(r => html`<li key=${r.id} class=${cx(taken(r) && 'taken')}><label><input type="checkbox" checked=${picked.has(r.id) && !taken(r)} disabled=${taken(r)} onChange=${() => toggle(r.id)} /><span class="tb-imp-main"><strong>${r.title}</strong><small>${[r.topic || '미분류', r.assignee, statuses[r.status], r.due ? `${shortDate(r.due)} 마감` : '마감 없음'].join(' · ')}</small></span>${taken(r) ? html`<span class="tag tb-src">이미 불러옴</span>` : r.priority !== 'share' && html`<span class=${'tag priority-tag ' + r.priority}>${taskPriorities[r.priority]}</span>`}</label></li>`)}</ul>
   <div class="tb-imp-foot"><div class="chip-group" role="group" aria-label="불러온 업무 담당"><span>담당</span>${[['', '미배정'], ...names.map(n => [n, n]), ['모두', '셋 다']].map(([v, l]) => html`<button type="button" key=${l} class="chip" aria-pressed=${teamOn(assignee, v)} onClick=${() => setAssignee(a => teamToggle(a, v))}>${l}</button>`)}</div>
    <div class="tb-imp-actions"><button type="button" class="secondary-button" disabled=${busy || !avail.length} onClick=${() => onImport(avail, assignee)}>보이는 업무 전체 불러오기 (${avail.length})</button><button type="button" class="primary-button" disabled=${busy || !chosen.length} onClick=${() => onImport(chosen, assignee)}>선택 불러오기 (${chosen.length})</button></div></div>
  <//>`}
 <//>`;
}

// C 보드는 팀 운영 화면, A·B는 기존 공유 보드.
function AppRoot() { return BOARD === 'C' ? html`<${TeamBoard} />` : html`<${Board} />`; }
if (window.PS_MOUNT) window.PS_MOUNT(AppRoot, ShareView); else render(html`<${AppRoot} />`, document.getElementById('app'));

// 확인 요청: 업무 사이에 필요한 확인·자료·피드백을 사람에게 요청하고, 받은 사람이 확인 완료로 닫는다.
function TeamAsks({focus = null, asks, tasks, comments, me, busy, onCreate, onUpdate, onDelete, onComment, onMark, onEditComment, onDeleteComment, onOpenTask}) {
 const others = SEATS.filter(s => s.key !== me.id).map(s => s.name);
 const [open, setOpen] = useState(false), [f, setF] = useState('me');
 const [form, setForm] = useState({ask_type: 'confirm', to: others[0] || '모두', task_id: '', title: '', body: '', due: 'none', date: ''});
 const [answer, setAnswer] = useState({}), [thread, setThread] = useState({});
 const isForMe = a => a.from_id !== me.id && (a.to === me.name || a.to === '모두');
 const lists = {me: asks.filter(a => a.state === 'open' && isForMe(a)), sent: asks.filter(a => a.state === 'open' && a.from_id === me.id), all: asks.filter(a => a.state === 'open'), done: asks.filter(a => a.state === 'done')};
 const list = [...lists[f]].sort((a, b) => f === 'done' ? b.done_at.localeCompare(a.done_at) : (a.reply_by || '9999').localeCompare(b.reply_by || '9999') || b.created_at.localeCompare(a.created_at));
 const dueOf = () => form.due === 'today' ? today() : form.due === 'tomorrow' ? offsetDate(today(), 1) : form.due === 'dayafter' ? offsetDate(today(), 2) : form.due === 'date' ? form.date : '';
 async function submit(e) { e.preventDefault(); const t = form.title.trim(); if (!t || busy) return; const task = tasks.find(x => x.id === form.task_id); try { await onCreate({ask_type: form.ask_type, to: form.to, task_id: task ? task.id : '', task_title: task ? task.title : '', title: t.slice(0, 150), body: form.body.trim().slice(0, 3000), reply_by: dueOf()}); setForm(v => ({...v, title: '', body: '', task_id: '', due: 'none', date: ''})); setOpen(false); setF('sent'); } catch {} }
 const set = (k, v) => setForm(x => ({...x, [k]: v}));
 // 링크모음에서 열었을 때: 그 확인 요청이 보이는 목록으로 바꾸고(댓글도 펼침) 링크가 있는 곳을 표시한다.
 const rootRef = useRef(null);
 useEffect(() => {
  const a = focus && focus.ask ? asks.find(v => v.id === focus.ask) : null; if (!a) return;
  setF(a.state === 'done' ? 'done' : isForMe(a) ? 'me' : a.from_id === me.id ? 'sent' : 'all'); setThread(t => ({...t, [a.id]: true}));
  let undo = () => {};
  const tm = setTimeout(() => { const root = rootRef.current, art = root && [...root.querySelectorAll('article.tb-ask')].find(el => el.getAttribute('data-ask') === a.id); if (art) undo = markLinks(art, focus.url, '.tb-ask-top'); }, 120);
  return () => { clearTimeout(tm); undo(); };
 }, [focus]);
 return html`<section class="pl-group tb-asks" ref=${rootRef}><div class="pl-group-head tb-asks-head"><span>확인 요청</span><small>업무에 필요한 확인 · 자료 · 피드백을 사람에게 요청해요</small><button type="button" class="tb-import-btn" onClick=${() => setOpen(v => !v)}>${I(open ? 'X' : 'Plus', 15)}${open ? '닫기' : '확인 요청 남기기'}</button></div>
  ${open && html`<form class="tb-ask-form" onSubmit=${submit}>
   <div class="tb-fields">
    <div><span>종류</span><div class="tb-chips">${Object.entries(ASK_TYPES).map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${form.ask_type === v} onClick=${() => set('ask_type', v)}>${l}</button>`)}</div></div>
    <div><span>받는 사람</span><div class="tb-chips">${[...others, '모두'].map(n => html`<button type="button" key=${n} class="chip" aria-pressed=${form.to === n} onClick=${() => set('to', n)}>${n}</button>`)}</div></div>
    <div><span>관련 업무</span><select class="tb-who tb-ask-task" value=${form.task_id} onChange=${e => set('task_id', e.target.value)}><option value="">선택 안 함</option>${[...tasks].sort(teamByDue).map(x => html`<option key=${x.id} value=${x.id}>${x.title}</option>`)}</select></div>
    <div><span>회신 기한</span><div class="tb-chips">${[['none', '없음'], ['today', '오늘'], ['tomorrow', '내일'], ['dayafter', '모레']].map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${form.due === v} onClick=${() => set('due', v)}>${l}</button>`)}<input type="date" class="chip-date" value=${form.due === 'date' ? form.date : ''} onInput=${e => setForm(x => ({...x, date: e.target.value, due: e.target.value ? 'date' : 'none'}))} /></div></div>
   </div>
   <input class="tb-ask-title" maxLength="150" placeholder="무엇을 확인·요청할까요? (예: 메인 배너 시안 B안 확인 부탁)" value=${form.title} onInput=${e => set('title', e.target.value)} />
   <textarea class="tb-ask-body" rows="3" maxLength="3000" placeholder="구체적으로 필요한 것 · 확인할 범위 · 참고 링크 (선택)" value=${form.body} onInput=${e => set('body', e.target.value)}></textarea>
   <div class="tb-ask-actions"><button class="primary-button" disabled=${busy || !form.title.trim()}>${I('Send', 14)}요청 남기기</button></div>
  </form>`}
  <div class="tb-ask-filter"><div class="dv-who" role="group" aria-label="요청 보기">${[['me', '나에게 온'], ['sent', '내가 보낸'], ['all', '열린 요청 전체'], ['done', '완료']].map(([k, l]) => html`<button type="button" key=${k} class=${cx('chip', k === 'me' && lists.me.length && 'late')} aria-pressed=${f === k} onClick=${() => setF(k)}>${l}<span>${lists[k].length}</span></button>`)}</div></div>
  ${!list.length ? html`<p class="tb-none pad">${f === 'me' ? '나에게 온 확인 요청이 없어요.' : f === 'sent' ? '내가 보낸 열린 요청이 없어요.' : f === 'done' ? '완료된 요청이 없어요.' : '열린 요청이 없어요.'}</p>` : list.map(a => { const cs = comments.filter(c => c.item_id === a.id).sort((x, y) => x.created_at.localeCompare(y.created_at)), d = a.reply_by ? dDay(a.reply_by) : null, mine = a.from_id === me.id, canDone = a.state === 'open' && (isForMe(a) || mine), showThread = thread[a.id] || (cs.length > 0 && cs.length <= 2); return html`<article class=${cx('tb-ask', a.state, 'type-' + a.ask_type)} key=${a.id} data-ask=${a.id}>
   <div class="tb-ask-top"><span class=${'tb-ask-type ' + a.ask_type}>${ASK_TYPES[a.ask_type]}</span><strong>${a.title}</strong>${d && a.state === 'open' && html`<span class=${cx('dday', d.cls)}>회신 ${d.label === '오늘' ? '오늘까지' : d.label}</span>`}</div>
   <div class="tb-ask-meta"><span>${a.from} → ${a.to}</span><span>${teamDay(inSeoul(a.created_at))} ${teamClock(a.created_at)}</span>${a.task_id && html`<button type="button" class="tag tb-ask-link" onClick=${() => onOpenTask(a.task_id)}>${I('Layers3', 12)}${a.task_title}</button>`}</div>
   ${a.body && html`<${TeamText} text=${a.body} class="tb-ask-text" />`}
   ${a.state === 'done' && html`<div class="tb-ask-done">${I('Check', 13)}<strong>${a.done_by}</strong> 확인 완료 · ${teamDay(inSeoul(a.done_at))} ${teamClock(a.done_at)}${a.answer ? html`<${TeamText} text=${a.answer} />` : ''}</div>`}
   ${showThread && html`<${TeamCommentList} cs=${cs} me=${me} busy=${busy} onMark=${onMark} onEdit=${onEditComment} onDelete=${onDeleteComment} />`}
   <div class="tb-ask-actions">
    ${cs.length > 2 && html`<button type="button" class="text-button" onClick=${() => setThread(t => ({...t, [a.id]: !t[a.id]}))}>${I('MessageCircle', 13)}댓글 ${cs.length} ${thread[a.id] ? '접기' : '보기'}</button>`}
    <${ReplyForm} key=${'r-' + a.id} busy=${busy} label="확인 요청 댓글" placeholder="댓글 · 질문 · 링크 · Shift+Enter 줄바꿈" onSend=${async t => { await onComment(a, t); setThread(x => ({...x, [a.id]: true})); }} />
    ${canDone && html`<span class="tb-ask-close"><input maxLength="300" placeholder="답변 (선택)" value=${answer[a.id] || ''} onInput=${e => { const v = e.target.value; setAnswer(r => ({...r, [a.id]: v})); }} /><button type="button" class="primary-button" disabled=${busy} onClick=${() => onUpdate(a, {state: 'done', done_by: me.name, done_at: nowIso(), answer: (answer[a.id] || '').trim()}, '확인 완료로 바꿨어요.')}>${I('Check', 14)}확인 완료</button></span>`}
    ${a.state === 'done' && (mine || a.done_by === me.name) && html`<button type="button" class="text-button" disabled=${busy} onClick=${() => onUpdate(a, {state: 'open', done_by: '', done_at: '', answer: ''}, '다시 열었어요.')}>다시 열기</button>`}
    ${mine && html`<button type="button" class="text-button tb-ask-del" disabled=${busy} onClick=${() => onDelete(a)}>${I('Trash2', 13)}지우기</button>`}
   </div>
  </article>`; })}
 </section>`;
}

// 오늘의 업무보고: 사람별로 오늘 한 일 · 링크 · 메모를 남기고, 서로 댓글을 단다.
// 메모 칸 높이 조절: 아래 가장자리 손잡이를 끌어 늘이고 줄인다(키보드 위·아래 화살표도). 고른 높이는 사람마다 기억, 두 번 누르면 기본으로.
function MemoBox({hKey, field = '', children}) {
 const DEF = 120, MIN = 80, MAX = 640, key = 'ps.memoH.' + hKey;
 const [h, setH] = useState(() => { try { const v = Number(localStorage.getItem(key)); return v >= MIN && v <= MAX ? v : DEF; } catch { return DEF; } });
 const refit = () => requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
 const save = v => { try { if (v === DEF) localStorage.removeItem(key); else localStorage.setItem(key, String(v)); } catch {} };
 const set = v => { const n = Math.max(MIN, Math.min(MAX, Math.round(v))); setH(n); refit(); return n; };
 const start = e => {
  if (e.button !== 0) return; e.preventDefault();
  const y0 = e.clientY, h0 = h; let last = h0;
  const move = ev => { last = set(h0 + ev.clientY - y0); };
  const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); document.body.classList.remove('memo-resizing'); save(last); };
  document.body.classList.add('memo-resizing');
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
 };
 return html`<div class="tb-memo-box" data-memo=${field || undefined} style=${`--memo-h:${h}px`}>${children}<div class="tb-memo-grip" role="separator" aria-orientation="horizontal" aria-label="메모 칸 높이 조절" aria-valuenow=${h} aria-valuemin=${MIN} aria-valuemax=${MAX} tabIndex="0" title="끌어서 칸 높이 조절 · 두 번 누르면 기본 높이" onPointerDown=${start} onDblClick=${() => save(set(DEF))} onKeyDown=${e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); save(set(h + (e.key === 'ArrowDown' ? 20 : -20))); } }}><i></i></div></div>`;
}

// 댓글 입력: Enter로 남기고 Shift+Enter로 줄바꿈(한글 조합 중 Enter는 무시). 줄이 늘면 칸이 커진다.
const keySend = (e, fn) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); fn(); return true; } return false; };
const fitArea = el => { if (!el) return; if (!el.value) { el.style.height = ''; return; } el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight + 2, 200) + 'px'; };
function ReplyForm({placeholder, busy, label, onSend}) {
 const [t, setT] = useState(''), ref = useRef(null);
 useEffect(() => fitArea(ref.current), [t]);
 async function send(e) { if (e) e.preventDefault(); const v = t.trim(); if (!v || busy) return; try { await onSend(v); setT(''); } catch {} }
 return html`<form class="tb-ask-reply tb-reply" onSubmit=${send}><textarea ref=${ref} rows="1" maxLength="3000" aria-label=${label} title="Enter로 남기기 · Shift+Enter로 줄바꿈" placeholder=${placeholder} value=${t} onInput=${e => setT(e.target.value)} onKeyDown=${e => keySend(e, send)}></textarea><button class="secondary-button" disabled=${busy || !t.trim()}>남기기</button></form>`;
}
function CommentEdit({c, busy, onCancel, onSave}) {
 const [t, setT] = useState(c.body), ref = useRef(null);
 useEffect(() => { const el = ref.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, []);
 useEffect(() => fitArea(ref.current), [t]);
 async function save(e) { if (e) e.preventDefault(); const v = t.trim(); if (!v || busy) return; try { await onSave(v); } catch {} }
 return html`<form class="tb-c-edit tb-c-inline" onSubmit=${save}><textarea ref=${ref} rows="2" maxLength="3000" aria-label="댓글 고치기" value=${t} onInput=${e => setT(e.target.value)} onKeyDown=${e => { if (!keySend(e, save) && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); } }}></textarea><div><button type="button" class="secondary-button" onClick=${onCancel}>취소</button><button class="primary-button" disabled=${busy || !t.trim()}>저장</button></div></form>`;
}
// 업무보고 · 확인 요청의 댓글 줄: 확인 · 좋아요, 내가 쓴 댓글은 수정 · 삭제.
function TeamCommentList({cs, me, busy, onMark, onEdit, onDelete}) {
 const [editing, setEditing] = useState(null);
 return html`<${Fragment}>${cs.map(c => { const mine = !!onEdit && c.author_id === me.id; return html`<div class="tb-ask-c" key=${c.id}><${Av} name=${personName(c.author_name)} mini /><div class="tb-ask-c-body">
  <div class="tb-ask-c-meta"><b>${personName(c.author_name)}</b><small>${teamDay(inSeoul(c.created_at))} ${teamClock(c.created_at)}${c.edited_at ? ' · 수정됨' : ''}</small>${!cPerson(c.author_name) ? abNote() : ''}${mine && editing !== c.id && html`<span class="tb-c-tools"><button type="button" class="text-button" onClick=${() => setEditing(c.id)}>수정</button>${onDelete && html`<button type="button" class="text-button" onClick=${() => onDelete(c)}>삭제</button>`}</span>`}</div>
  ${editing === c.id ? html`<${CommentEdit} c=${c} busy=${busy} onCancel=${() => setEditing(null)} onSave=${async t => { await onEdit(c, t); setEditing(null); }} />` : html`<${TeamText} text=${c.body} />`}
  <${TeamMarks} c=${c} me=${me} onMark=${onMark} />
 </div></div>`; })}<//>`;
}

// 오늘 한 일 = 프로젝트(C 업무) → 세부 업무 → 진행률(%). 프로젝트를 고르고 그 세부 업무를 고르거나, 목록에 없으면 새로 적는다(그 업무의 세부 업무로도 추가).
// %를 바꾸면 그 업무의 세부 업무 진행률도 같이 바뀌고(업무 진행률 → 연결된 A·B 업무까지), 보고 줄에는 그때 값이 남는다(지난 날 보고는 그 값, 오늘은 지금 값).
// 세부 업무가 없는 업무는 프로젝트 줄에서 업무 진행률을 바로 고른다. 프로젝트 없이 한 줄로도 적을 수 있다.
// 보고 줄: {id, text, task_id, task_title, check_id, pct}. task_id만 있고 check_id가 없으며 글이 업무 이름으로 시작하면 '프로젝트 줄'(제목만 보임).
// seats: 카드를 만들 자리(기본은 이 보드 자리). viewOnly: A·B 보드 '디자인팀' 탭처럼 보기만 할 때(모든 카드 비활성, 댓글 · 확인 · 좋아요는 onComment · onMark가 있으면 가능).
// 업무보고 작성 현황 달력: 달마다 날짜별로 누가 썼는지(사람마다 색 점), 몇 명 썼는지, 이번 달 사람별 작성 일수. 날짜를 누르면 그날 보고로 간다.
const RC_COLORS = ['#315df8', '#e0922c', '#2f9e6e', '#9b5de5', '#d6456b'];
const repHas = r => !!r && (r.lines.length > 0 || !!r.note.trim() || !!r.next.trim() || r.links.length > 0);
function ReportCalendar({reports, seats, day, onPick, onClose}) {
 const [month, setMonth] = useState(day.slice(0, 7)), ref = useRef(null);
 useEscape(true, onClose);
 useEffect(() => { const down = e => { if (ref.current && !ref.current.contains(e.target) && !(e.target.closest && e.target.closest('.tb-rep-cal'))) onClose(); }; const t = setTimeout(() => document.addEventListener('pointerdown', down), 0); return () => { clearTimeout(t); document.removeEventListener('pointerdown', down); }; }, [onClose]);
 const t = today(), first = month + '-01', start = mondayOf(first);
 const nextMonth = m => { const [y, mo] = m.split('-').map(Number), d = new Date(Date.UTC(y, mo - 1 + 1, 1)); return d.toISOString().slice(0, 7); };
 const prevMonth = m => { const [y, mo] = m.split('-').map(Number), d = new Date(Date.UTC(y, mo - 2, 1)); return d.toISOString().slice(0, 7); };
 const last = offsetDate(nextMonth(month) + '-01', -1), weeks = Math.ceil((Math.round((Date.parse(last + 'T12:00:00Z') - Date.parse(start + 'T12:00:00Z')) / 864e5) + 1) / 7);
 const cells = Array.from({length: weeks * 7}, (_, i) => offsetDate(start, i));
 const wrote = new Map(); for (const r of reports) if (repHas(r) && seats.some(s => s.key === r.seat)) { if (!wrote.has(r.day)) wrote.set(r.day, new Set()); wrote.get(r.day).add(r.seat); }
 const inMonth = d => d.slice(0, 7) === month, work = cells.filter(d => inMonth(d) && d <= t);
 const colorOf = i => RC_COLORS[i % RC_COLORS.length];
 return html`<div class="rc-pop" ref=${ref} role="dialog" aria-label="업무보고 작성 현황">
  <div class="rc-head"><button type="button" class="icon-button" aria-label="이전 달" onClick=${() => setMonth(prevMonth(month))}>${I('ChevronLeft', 15)}</button><strong>${Number(month.slice(0, 4))}년 ${Number(month.slice(5))}월</strong><button type="button" class="icon-button" aria-label="다음 달" disabled=${month >= t.slice(0, 7)} onClick=${() => setMonth(nextMonth(month))}>${I('ChevronRight', 15)}</button>${month !== t.slice(0, 7) && html`<button type="button" class="text-button" onClick=${() => setMonth(t.slice(0, 7))}>이번 달</button>`}<button type="button" class="icon-button rc-x" aria-label="닫기" onClick=${onClose}>${I('X', 15)}</button></div>
  <div class="rc-grid">${['월', '화', '수', '목', '금', '토', '일'].map((w, i) => html`<span key=${w} class=${cx('rc-wd', i >= 5 && 'we')}>${w}</span>`)}
   ${cells.map((d, i) => { const who = wrote.get(d) || new Set(), n = seats.filter(s => who.has(s.key)).length, fut = d > t; return html`<button type="button" key=${d} class=${cx('rc-day', !inMonth(d) && 'out', d === t && 'today', d === day && 'on', fut && 'future', i % 7 >= 5 && 'we', n && n === seats.length && 'all')} disabled=${fut} title=${`${shortDate(d)} · ${n ? seats.filter(s => who.has(s.key)).map(s => s.name).join(', ') + ' 작성' : '작성 없음'}`} onClick=${() => onPick(d)}><b>${Number(d.slice(8))}</b><span class="rc-dots">${seats.map((s, k) => html`<i key=${s.key} class=${cx(who.has(s.key) && 'on')} style=${who.has(s.key) ? `background:${colorOf(k)}` : ''}></i>`)}</span>${n > 0 && html`<small>${n}/${seats.length}</small>`}</button>`; })}</div>
  <div class="rc-sum"><span class="rc-sum-label">${Number(month.slice(5))}월 작성</span>${seats.map((s, k) => { const c = work.filter(d => (wrote.get(d) || new Set()).has(s.key)).length; return html`<span key=${s.key} class="rc-person"><i style=${`background:${colorOf(k)}`}></i>${s.name}<b>${c}</b>일</span>`; })}</div>
 </div>`;
}
// 업무보고 '오늘 한 일' 고르기(11-05 두 번째, 사용자 '구조가 헷갈려 · 세부 업무 목록처럼 위계가 보이게 · 더 넓게 · 사용성 고도화'):
// 넓은 창 하나에 프로젝트(업무) → 세부 업무를 세부 업무 목록과 같은 모양으로. 체크한 것들을 '오늘 보고에 넣기'로 한 번에 넣고, 고른 줄은 그 자리에서 오늘 %를 맞춘다.
// 프로젝트 칸 체크 = 보이는 남은 세부 업무 모두(세부 업무가 없으면 업무만). 프로젝트마다 맨 아래 칸에 적고 Enter = 세부 업무로 바로 추가 + 체크.
// 연필 = 이름 · % 고치기 · 지우기(고치면 '조정됨'). 찾기: 업무 · 세부 업무 이름으로 좁히고, 없으면 적은 글을 업무 없이 한 줄로. 위 · 아래 화살표로 줄 이동.
// 순서: 오늘 내가 바꾼 업무('오늘 손댐', 최근 것부터) → 진행 중 → 예정 → 보류 → (그날) 완료, 같은 상태 안에서는 보드 순서.
// 처음에는 내 업무 중 세부 업무가 있는 진행 중 · 예정 · 오늘 손댄 업무만 펼친다.
const wpRank = x => ({doing: 0, todo: 1, hold: 2}[x.status] ?? 3);
// 좁은 카드(11-05, 사용자 '강승연 · 안은지 화면이 깨진다'): 이름 칸이 200px보다 좁아지면 시간 · % 칸을 이름 아래 둘째 줄로(narrow).
// 화면 폭이 아니라 카드 폭 기준(세 사람 카드가 나란히면 데스크톱도 좁다). 폭이 바뀔 때만 다시 잰다.
function RepWork({cls, children}) {
 const ref = useRef(null), [narrow, setNarrow] = useState(false);
 const fit = () => {
  const el = ref.current; if (!el) return;
  let nr = false;
  const row = el.querySelector('.tb-rep-row');
  if (row) { const ctl = row.querySelector('.tb-rep-ctl'), acts = row.querySelector('.tb-rep-acts'); nr = row.clientWidth > 0 && row.clientWidth < 16 + 8 + 200 + 8 + (ctl ? ctl.offsetWidth : 0) + (acts ? 8 + acts.offsetWidth : 0); }
  // 업무 없는 줄(11-09): 도구(업무에 잇기 · 시간 · ×) 때문에 글 칸이 160px보다 좁아지면 도구를 둘째 줄로.
  el.querySelectorAll('.tb-rep-lines > li').forEach(li => { const tools = li.querySelector(':scope > .tb-rep-free-tools'); if (tools && li.clientWidth > 0 && li.clientWidth < 8 + 8 + 160 + 8 + tools.offsetWidth) nr = true; });
  setNarrow(nr);
 };
 useLayoutEffect(fit);
 useEffect(() => {
  const el = ref.current; if (!el) return;
  if (typeof ResizeObserver === 'undefined') { window.addEventListener('resize', fit); return () => window.removeEventListener('resize', fit); }
  let lastW = el.clientWidth, raf = 0;
  const ro = new ResizeObserver(() => { const w = el.clientWidth; if (w === lastW) return; lastW = w; cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
  ro.observe(el); return () => { ro.disconnect(); cancelAnimationFrame(raf); };
 }, []);
 return html`<div class=${cx(cls, narrow && 'narrow')} ref=${ref}>${children}</div>`;
}
function WorkPick({mine: mine0, others: others0, usedOf, projIn, busy, focus = '', draft = '', who = '', day = '', onClose, onInsert, onAddSub, onSaveSub, onRemoveSub, onFreeLine, onCreate = null, similarOf = null, isTouched = null}) {
 const hot = x => !!(isTouched && isTouched(x));
 const sortW = list => [...list].sort((a, b) => Number(hot(b)) - Number(hot(a)) || (hot(a) && hot(b) ? String(b.updated_at || '').localeCompare(String(a.updated_at || '')) : wpRank(a) - wpRank(b) || teamOrder(a, b)));
 const mine = sortW(mine0), others = sortW(others0), all = [...mine, ...others];
 const [q, setQ] = useState(''), [open, setOpen] = useState(() => new Set([...mine.filter(x => x.checklist.length && (wpRank(x) < 2 || hot(x))).map(x => x.id), ...(focus ? [focus] : [])])), [sel, setSel] = useState(() => new Map());
 // 추가하기(11-05): 새 업무(내 업무 · 진행 중) / 비슷한 업무의 세부 업무로 / 업무 없이 한 줄. 만든 뒤에는 그 업무를 펼치고 세부 업무 칸에 바로 적게(focusTid).
 const [addOpen, setAddOpen] = useState(false), [newText, setNewText] = useState(''), focusTid = useRef('');
 const [edit, setEdit] = useState(null), [drafts, setDrafts] = useState(() => (focus && draft ? {[focus]: draft} : {})), [saving, setSaving] = useState(false);
 const bodyRef = useRef(null), findRef = useRef(null);
 const busyAll = busy || saving, K = (tid, cid = '') => tid + ':' + cid;
 useFreshTick(all);
 useEffect(() => { const id = focusTid.current, b = bodyRef.current; if (!id || busyAll || !b) return; const blk = b.querySelector(`[data-tid="${id}"]`); if (!blk) return; focusTid.current = ''; b.scrollTop = Math.max(0, blk.offsetTop - b.offsetTop - 8); const inp = blk.querySelector('.wp-add input'); if (inp) inp.focus(); });
 // 열 때: 고른 업무(오늘 손댄 업무 · 비슷한 업무 · 보고의 업무에서 왔을 때)가 보이게 스크롤하고, 적어 둔 글이 있으면 그 업무 추가 칸에. 아니면 찾기 칸(마우스 화면만 — 모바일은 자판이 목록을 가림).
 useEffect(() => {
  const b = bodyRef.current, coarse = !!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const blk = focus && b ? b.querySelector(`[data-tid="${focus}"]`) : null;
  if (blk) { b.scrollTop = Math.max(0, blk.offsetTop - b.offsetTop - 8); const inp = draft && blk.querySelector('.wp-add input'); if (inp) { setTimeout(() => inp.focus(), 60); return; } }
  if (!coarse && findRef.current) setTimeout(() => findRef.current && findRef.current.focus(), 60);
 }, []);
 const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ''), qq = norm(q);
 const projHit = x => norm(x.title).includes(qq);
 const subsOf = x => (!qq || projHit(x) ? x.checklist : x.checklist.filter(c => norm(c.text).includes(qq)));
 const shown = list => (qq ? list.filter(x => projHit(x) || subsOf(x).length) : list);
 const flip = id => setOpen(s => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
 const avail = x => { const used = usedOf(x.id); return subsOf(x).filter(c => !used.has(c.id)); };
 const pState = x => {
  if (!x.checklist.length) return {on: sel.has(K(x.id)), mixed: false, off: projIn(x.id), av: []};
  const av = avail(x), n = av.filter(c => sel.has(K(x.id, c.id))).length;
  return {on: av.length > 0 && n === av.length, mixed: n > 0 && n < av.length, off: !av.length, av};
 };
 const toggleProj = x => {
  const st = pState(x); if (st.off) return;
  setSel(m => { const n = new Map(m); if (!x.checklist.length) { if (n.has(K(x.id))) n.delete(K(x.id)); else n.set(K(x.id), {tid: x.id, cid: '', pct: x.progress || 0, h: tlDay(x.time_log, who, day)}); } else if (st.on) st.av.forEach(c => n.delete(K(x.id, c.id))); else st.av.forEach(c => { if (!n.has(K(x.id, c.id))) n.set(K(x.id, c.id), {tid: x.id, cid: c.id, pct: c.pct}); }); return n; });
  if (!st.on && x.checklist.length) setOpen(s => new Set(s).add(x.id));
 };
 const toggleSub = (x, c) => setSel(m => { const n = new Map(m), k = K(x.id, c.id); if (n.has(k)) n.delete(k); else n.set(k, {tid: x.id, cid: c.id, pct: c.pct, h: tlDay(c.time_log, who, day)}); return n; });
 const setPct = (k, v) => setSel(m => { const o = m.get(k); if (!o) return m; const n = new Map(m); n.set(k, {...o, pct: v}); return n; });
 // 오늘 시간(11-09, 사용자 '업무 보고 고르기에도 time'): 고른 줄마다 오늘 쓴 시간, 넣을 때 내 · 오늘 칸에 적는다.
 const setH = (k, v) => setSel(m => { const o = m.get(k); if (!o) return m; const n = new Map(m); n.set(k, {...o, h: v}); return n; });
 // 넣을 것: 목록 차례대로(업무 순서 → 세부 업무 순서). 그사이 지워진 것 · 이미 넣은 것은 뺀다.
 const picks = () => { const out = []; all.forEach(x => { const used = usedOf(x.id), p = sel.get(K(x.id)); if (p && !x.checklist.length && !projIn(x.id)) out.push({x, c: null, pct: p.pct, h: p.h || 0}); x.checklist.forEach(c => { const s = sel.get(K(x.id, c.id)); if (s && !used.has(c.id)) out.push({x, c, pct: s.pct, h: s.h || 0}); }); }); return out; };
 const n = picks().length;
 async function insert() { const list = picks(); if (!list.length || busyAll) return; setSaving(true); try { await onInsert(list); setSel(new Map()); onClose(); } catch {} finally { setSaving(false); } }
 const close = () => { if (n && !confirm(`고른 ${n}개를 오늘 보고에 넣지 않고 닫을까요?`)) return; onClose(); };
 async function addSub(e, x) {
  e.preventDefault(); const t = String(drafts[x.id] || '').trim(); if (!t || busyAll) return;
  setSaving(true);
  try { const cid = await onAddSub(x, t.slice(0, 200)); setDrafts(d => ({...d, [x.id]: ''})); if (cid) setSel(m => { const nn = new Map(m); nn.delete(K(x.id)); nn.set(K(x.id, cid), {tid: x.id, cid, pct: 0}); return nn; }); } catch {} finally { setSaving(false); }
 }
 async function save(e, x, c) { e.preventDefault(); const t = String((edit && edit.text) || '').trim(), v = edit ? edit.pct : c.pct; if (!t || busyAll) return; setSaving(true); try { await onSaveSub(x, c, {text: t.slice(0, 200), pct: v}); setEdit(null); setPct(K(x.id, c.id), v); } catch {} finally { setSaving(false); } }
 async function remove(x, c) { if (busyAll) return; setSaving(true); try { if (await onRemoveSub(x, c)) { setEdit(null); setSel(m => { if (!m.has(K(x.id, c.id))) return m; const nn = new Map(m); nn.delete(K(x.id, c.id)); return nn; }); } } catch {} finally { setSaving(false); } }
 const doneAdd = () => { setNewText(''); setAddOpen(false); setQ(''); };
 async function addFree(text) { const t = String(text || '').trim(); if (!t || busyAll) return; setSaving(true); try { await onFreeLine(t.slice(0, 300)); doneAdd(); if (findRef.current) findRef.current.focus(); } catch {} finally { setSaving(false); } }
 const free = () => addFree(q);
 // 새 업무로 추가: 내 업무 · 진행 중으로 만들고 바로 고름(세부 업무 없이 업무로), 펼쳐서 세부 업무 칸에 바로 적게.
 async function createNew(text) { const t = String(text || '').trim(); if (!t || busyAll || !onCreate) return; setSaving(true); try { const id = await onCreate(t.slice(0, 200)); if (id) { setOpen(s0 => new Set(s0).add(id)); setSel(m => new Map(m).set(K(id), {tid: id, cid: '', pct: 0})); focusTid.current = id; } doneAdd(); } catch {} finally { setSaving(false); } }
 // 비슷한 업무를 고르면: 적은 글을 그 업무의 세부 업무로 추가하고 고름.
 async function addToTask(x, text) { const t = String(text || '').trim(); if (!t || busyAll) return; setSaving(true); try { const cid = await onAddSub(x, t.slice(0, 200)); if (cid) { setSel(m => { const nn = new Map(m); nn.delete(K(x.id)); nn.set(K(x.id, cid), {tid: x.id, cid, pct: 0}); return nn; }); setOpen(s0 => new Set(s0).add(x.id)); focusTid.current = x.id; } doneAdd(); } catch {} finally { setSaving(false); } }
 const sims = addOpen && similarOf && newText.trim().length >= 2 ? similarOf(newText) : [];
 // 위 · 아래 화살표: 찾기 칸 · 업무 줄 · 세부 업무 줄 · 추가 칸 사이를 옮겨 다닌다(% 고르기 안에서는 그대로).
 const nav = e => {
  if ((e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || e.target.tagName === 'SELECT') return;
  const els = [...e.currentTarget.querySelectorAll('[data-nav]')].filter(el => !el.disabled), i = els.indexOf(e.target); if (i < 0) return;
  const to = els[e.key === 'ArrowDown' ? i + 1 : i - 1]; if (!to) return;
  e.preventDefault(); to.focus(); if (to.scrollIntoView) to.scrollIntoView({block: 'nearest'});
 };
 const pctOpts = v => [...new Set([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, v])].sort((a, b) => a - b);
 const tone = v => cx(v > 0 && v < 100 && 'mid', v >= 100 && 'full');
 const pctRO = v => html`<span class=${cx('check-pct wp-pct', tone(v))}><span class="check-pct-bar"><i style=${`width:${v}%`}></i></span><b>${v}%</b></span>`;
 // 하루 최대 12h(11-09): 이 줄 말고 그날 쓴 시간 = 저장된 그날 합계 − 고른 줄들의 저장된 값 + 다른 고른 줄 값.
 const savedOf = (x, cid) => (!x ? 0 : cid ? tlDay((x.checklist.find(c => c.id === cid) || {}).time_log, who, day) : tlDay(x.time_log, who, day));
 const usedFor = (k, self = 0) => { let b = tlDayTotal(who, day); sel.forEach((o, kk) => { b -= savedOf(all.find(t => t.id === o.tid), o.cid); if (kk !== k) b += o.h || 0; }); if (!sel.has(k)) b -= self; return Math.max(0, b); };
 // 줄마다 오늘 시간(11-09, 사용자 '고르기 창도 세부 업무 줄처럼'): 안 고른 줄에서 시간을 고르면 그 줄도 같이 골라진다.
 const timeSel = (v, set, label, k, log = null) => html`<${HourPop} who=${who} day=${day} show=${v || 0} label=${label} head=${label.replace('오늘 시간: ', '')} tip="오늘 이 일에 쓴 내 시간 · 고르면 오늘 한 일로도 골라져요" disabled=${busyAll} valueAt=${() => v || 0} usedAt=${() => usedFor(k, v || 0)} peersAt=${log ? d => tlPeers(log, d, who) : null} onChange=${set} />`;
 const pickWithH = (x, c, h) => setSel(m => { const n = new Map(m), k = c ? K(x.id, c.id) : K(x.id); n.set(k, {tid: x.id, cid: c ? c.id : '', pct: c ? c.pct : (x.progress || 0), h}); return n; });
 const timeRO = v => (v > 0 ? html`<span class="check-time ro set wp-time" title="오늘 적은 내 시간">${I('Clock', 12)}<b>${fmtH(v)}</b></span>` : html`<span class="check-time ro wp-time"></span>`);
 const pctSel = (v, set, label, base = null, shared = false) => html`<span class=${cx('check-pct wp-pct on', tone(v))} title="오늘 진행률 · 넣을 때 업무에도 반영돼요"><span class="check-pct-bar"><i style=${`width:${v}%`}></i></span><${PctPop} value=${v} base=${base} shared=${shared} label=${label} head=${label.replace('오늘 진행률: ', '')} disabled=${busyAll} onChange=${set} /></span>`;
 // 같이 하는 세부 업무(11-09): 실무자에 내가 없으면 시간을 넣을 때 같이 한 사람으로 더해진다(checkTimeAct) — 줄에 '+나'로 미리 보여 준다.
 const withMe = (c, s) => !!s && (s.h || 0) > 0 && !checkPeople(c).includes(who);
 const editRow = (x, c) => html`<li key=${'e' + c.id} class="wp-sub editing"><form class="wp-edit" onSubmit=${e => save(e, x, c)}>
   <input class="wp-edit-text" aria-label="세부 업무 이름" maxLength="200" value=${edit.text} ref=${focusOnMount} onInput=${e => { const v = e.target.value; setEdit(o => o && {...o, text: v}); }} onKeyDown=${e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setEdit(null); } }} />
   <${PctPop} cls="wp-edit-pp" value=${edit.pct} base=${c.pct} label="진행률" head=${edit.text || c.text} onChange=${v => setEdit(o => o && {...o, pct: v})} />
   <button class="primary-button small" disabled=${busyAll || !edit.text.trim()}>저장</button><button type="button" class="text-button" onClick=${() => setEdit(null)}>취소</button>
   <button type="button" class="icon-button wp-del" aria-label=${`지우기: ${c.text}`} title="이 세부 업무 지우기" disabled=${busyAll} onClick=${() => remove(x, c)}>${I('Trash2', 14)}</button>
  </form></li>`;
 const subRow = (x, c, used) => {
  const k = K(x.id, c.id), s = sel.get(k), on = !!s && !used;
  return html`<li key=${c.id} class=${cx('wp-sub', on && 'on', used && 'used')}>
   <label class="check-tick wp-sub-main" title=${used ? '오늘 보고에 이미 넣었어요 · 빼려면 보고에서 ×' : on ? '눌러서 빼기' : '오늘 한 일로 고르기'}><input type="checkbox" data-nav aria-label=${c.text} checked=${used || on} disabled=${used || busyAll} onChange=${() => toggleSub(x, c)} /><span class="check-box">${I('Check', 12)}</span><span class="wp-sub-text">${c.text}</span><${CheckTag} c=${c} />${used ? html`<span class="wp-in">보고에 있음</span>` : ''}</label>
   ${cSeenName(c.by) || withMe(c, on && s) ? html`<small class=${cx('check-by', withMe(c, on && s) && 'plus')} title=${withMe(c, on && s) ? '넣으면 같이 한 사람(실무자)에 내 이름이 더해져요' : ''}>${cSeenName(c.by)}${withMe(c, on && s) ? html`<em>${cSeenName(c.by) ? '+ 나' : '나'}</em>` : ''}</small>` : ''}
   ${used ? timeRO(tlDay(c.time_log, who, day)) : on ? timeSel(s.h, v => setH(k, v), `오늘 시간: ${c.text}`, k, c.time_log) : timeSel(tlDay(c.time_log, who, day), v => pickWithH(x, c, v), `오늘 시간: ${c.text}`, k, c.time_log)}
   ${on ? pctSel(s.pct, v => setPct(k, v), `오늘 진행률: ${c.text}`, c.pct, checkPeople(c).length > 1 || !checkPeople(c).includes(who)) : pctRO(c.pct)}
   <button type="button" class="wp-pen" aria-label=${`고치기: ${c.text}`} title="이름 · % 고치기 · 지우기" disabled=${busyAll} onClick=${() => setEdit({tid: x.id, id: c.id, text: c.text, pct: c.pct})}>${I('Pencil', 13)}</button>
  </li>`;
 };
 const block = (x, other) => {
  const st = pState(x), exp = !!qq || open.has(x.id), subs = subsOf(x), used = usedOf(x.id), cs = checkStat(x), solo = !x.checklist.length, ps = solo ? sel.get(K(x.id)) : null, inRep = used.size > 0 || projIn(x.id);
  const meta = [statuses[x.status], x.due ? dDay(x.due).label : '', other ? teamWho(x.assignee) : ''].filter(Boolean).join(' · ');
  return html`<section key=${x.id} class=${cx('wp-proj', exp && 'open', (st.on || st.mixed) && 'picked', x.status === 'hold' && 'hold', teamDelayed(x) && 'late')} data-tid=${x.id}>
   <div class="wp-proj-head">
    <label class=${cx('check-tick wp-ptick', st.mixed && 'mixed', st.off && 'off')} title=${solo ? (st.off ? '오늘 보고에 이미 넣었어요' : '세부 업무 없이 이 업무로 고르기') : st.off ? '남은 세부 업무가 없어요' : '이 업무의 세부 업무 모두 고르기'}><input type="checkbox" aria-label=${`${x.title} · ${solo ? '업무로 고르기' : '세부 업무 모두 고르기'}`} checked=${st.on || (solo && st.off)} indeterminate=${st.mixed} disabled=${st.off || busyAll} onChange=${() => toggleProj(x)} /><span class="check-box">${I(st.mixed ? 'Minus' : 'Check', 12)}</span></label>
    <button type="button" class="wp-proj-btn" data-nav aria-expanded=${exp} title=${qq ? x.title : exp ? '접기' : '펼쳐서 세부 업무 보기'} onClick=${() => { if (!qq) flip(x.id); }}>${I('ChevronRight', 15)}<span class="wp-proj-main"><span class="wp-proj-title"><span class="wp-proj-name">${x.title}</span>${teamFresh(x) ? html`<${TeamNewTag} x=${x} />` : ''}${teamDelayed(x) ? html`<${TeamLateTag} x=${x} />` : ''}</span><span class="wp-proj-meta"><span>${meta}</span>${hot(x) ? html`<span class="wp-today" title=${`오늘 ${teamClock(x.updated_at)}에 내가 바꾼 업무`}>오늘 손댐</span>` : ''}${inRep ? html`<span class="wp-in">보고에 있음</span>` : ''}</span></span></button>
    <span class=${cx('wp-count', solo && 'none')} title=${solo ? '세부 업무가 없어요' : '끝낸 세부 업무 / 전체'}>${solo ? '세부 없음' : `세부 ${cs.done}/${cs.total}`}</span>
    ${ps ? timeSel(ps.h, v => setH(K(x.id), v), `오늘 시간: ${x.title}`, K(x.id)) : solo && !projIn(x.id) ? timeSel(tlDay(x.time_log, who, day), v => pickWithH(x, null, v), `오늘 시간: ${x.title}`, K(x.id)) : solo ? timeRO(tlDay(x.time_log, who, day)) : html`<span class="check-time ro wp-time"></span>`}
    ${ps ? pctSel(ps.pct, v => setPct(K(x.id), v), `오늘 진행률: ${x.title}`, x.progress || 0) : pctRO(x.progress || 0)}
   </div>
   ${exp && html`<ul class="wp-subs">
    ${subs.map(c => (edit && edit.tid === x.id && edit.id === c.id ? editRow(x, c) : subRow(x, c, used.has(c.id))))}
    ${!qq || projHit(x) ? html`<li class="wp-addli" key="add"><form class="check-add wp-add" onSubmit=${e => addSub(e, x)}>${I('Plus', 14)}<input data-nav maxLength="200" aria-label=${`세부 업무 추가: ${x.title}`} placeholder=${x.checklist.length ? '세부 업무 추가 후 Enter · 바로 골라져요' : '첫 세부 업무를 적고 Enter · 바로 골라져요'} value=${drafts[x.id] || ''} disabled=${busyAll} onInput=${e => { const v = e.target.value; setDrafts(d => ({...d, [x.id]: v})); }} /></form></li>` : ''}
   </ul>`}
  </section>`;
 };
 const m = shown(mine), o = shown(others), allOpen = all.length > 0 && all.every(x => open.has(x.id)), qt = q.trim();
 return html`<${Dialog} class="wp-dlg" title="오늘 한 일 고르기" description="업무를 펼쳐 오늘 한 세부 업무를 체크하고 오늘 %를 맞춘 뒤 넣어요. 목록에 없는 일은 ‘추가하기’로 바로 만들 수 있어요." onClose=${close}>
  <div class="wp-wrap" onKeyDown=${nav}>
   <div class="wp-tools"><div class="wp-tools-row">
    <label class="wp-find">${I('Search', 15)}<input ref=${findRef} data-nav type="search" maxLength="300" aria-label="업무 · 세부 업무 찾기" placeholder="업무 · 세부 업무 이름으로 찾기" value=${q} onInput=${e => setQ(e.target.value)} onKeyDown=${e => { if (e.key === 'Escape' && q) { e.preventDefault(); e.stopPropagation(); setQ(''); } else if (e.key === 'Enter' && !e.isComposing && qt) { e.preventDefault(); if (!m.length && !o.length) free(); else { const f = bodyRef.current && bodyRef.current.querySelector('input[type=checkbox][data-nav]:not(:disabled)'); if (f) f.focus(); } } }} /></label>
    <button type="button" class=${cx('text-button wp-addbtn', addOpen && 'on')} aria-expanded=${addOpen} title="새 업무 · 세부 업무 · 한 줄 추가" onClick=${() => { if (addOpen) { setAddOpen(false); setNewText(''); } else { setNewText(qt); setAddOpen(true); } }}>${I(addOpen ? 'X' : 'Plus', 14)}${addOpen ? '추가 닫기' : '추가하기'}</button>
    ${!qq && all.length > 0 && html`<button type="button" class="text-button wp-all" title=${allOpen ? '모두 접기' : '모두 펼치기'} onClick=${() => setOpen(allOpen ? new Set() : new Set(all.map(x => x.id)))}>${I(allOpen ? 'ChevronsDownUp' : 'ChevronsUpDown', 14)}<span>${allOpen ? '모두 접기' : '모두 펼치기'}</span></button>`}
   </div>
   ${addOpen && html`<div class="wp-new" role="group" aria-label="새로 추가">
    <form class="wp-new-row" onSubmit=${e => { e.preventDefault(); if (onCreate) createNew(newText); else addFree(newText); }}>
     <span class="wp-new-label">${I('Plus', 14)}새로 추가</span>
     <input ref=${focusOnMount} data-nav maxLength="200" aria-label="새로 추가할 이름" placeholder=${onCreate ? '새 업무 이름 · Enter면 내 업무(진행 중)로 추가' : '오늘 한 일 · Enter면 업무 없이 한 줄로'} value=${newText} disabled=${busyAll} onInput=${e => setNewText(e.target.value)} onKeyDown=${e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); setAddOpen(false); setNewText(''); } }} />
     ${onCreate ? html`<button class="primary-button small" disabled=${busyAll || !newText.trim()}>새 업무로 추가</button>` : ''}
     <button type=${onCreate ? 'button' : 'submit'} class=${onCreate ? 'secondary-button small' : 'primary-button small'} disabled=${busyAll || !newText.trim()} onClick=${e => { if (onCreate) { e.preventDefault(); addFree(newText); } }}>한 줄로 넣기</button>
    </form>
    ${sims.length > 0 ? html`<div class="wp-new-sim">${I('Sparkles', 12)}<span>비슷한 업무가 있어요 · 누르면 그 업무의 세부 업무로</span>${sims.map(x => html`<button type="button" key=${x.id} class="chip" disabled=${busyAll} title=${`‘${newText.trim()}’을 이 업무의 세부 업무로 추가`} onClick=${() => addToTask(x, newText)}>${x.title}</button>`)}</div>` : html`<p class="wp-new-help">새 업무는 내 업무 · 진행 중으로 만들어지고 바로 골라져요. 이어서 세부 업무를 적을 수 있어요.</p>`}
   </div>`}
   </div>
   <div class="wp-body" ref=${bodyRef}>
    ${!all.length && html`<p class="wp-none">아직 진행 중인 업무가 없어요. 찾기 칸에 적으면 업무 없이 한 줄로 넣을 수 있어요.</p>`}
    ${m.length > 0 && html`<div class="wp-group"><span>내 업무</span><small>${m.length}</small></div>${m.map(x => block(x, false))}`}
    ${o.length > 0 && html`<div class="wp-group"><span>다른 업무</span><small>${o.length}</small></div>${o.map(x => block(x, true))}`}
    ${qq && !m.length && !o.length && all.length > 0 ? html`<p class="wp-none">‘${qt}’에 맞는 업무 · 세부 업무가 없어요.</p>` : ''}
    ${qt ? html`<div class="wp-free-row">${onCreate ? html`<button type="button" class="wp-free" data-nav disabled=${busyAll} onClick=${() => createNew(qt)}>${I('Plus', 14)}<span>‘<b>${qt.length > 30 ? qt.slice(0, 29) + '…' : qt}</b>’ 새 업무로 추가</span></button>` : ''}<button type="button" class="wp-free line" data-nav disabled=${busyAll} onClick=${free}>${I('Plus', 14)}<span>${onCreate ? '업무 없이 한 줄로 넣기' : html`‘<b>${qt.length > 30 ? qt.slice(0, 29) + '…' : qt}</b>’ 업무 없이 한 줄로 넣기`}</span></button></div>` : ''}
   </div>
  </div>
  <div class="wp-foot"><span class="wp-sum">${n ? html`<b>${n}</b>개 골랐어요` : '체크한 것이 오늘 한 일에 들어가요'}</span>${n > 0 && html`<button type="button" class="text-button wp-clear" disabled=${busyAll} onClick=${() => setSel(new Map())}>모두 빼기</button>`}<button type="button" class="secondary-button wp-close" onClick=${close}>닫기</button><button type="button" class="primary-button wp-go" disabled=${!n || busyAll} onClick=${insert}>${I('Check', 15)}오늘 보고에 넣기${n ? ` ${n}` : ''}</button></div>
 <//>`;
}

// 업무보고 이미지(11-05, 복사하기): 내 그날 보고를 카톡에 붙이기 좋은 카드 한 장으로 다시 그린다(입력 칸 · 버튼 없이, 폭 720 · 2배 선명도).
async function reportPng(d) {
 try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch {}
 const W = 720, P = 32, S = 2, FF = getComputedStyle(document.body).fontFamily || 'sans-serif';
 const C = {navy: '#0b1c5c', ink: '#1d2a44', gray: '#8a93a8', line: '#e5e8f5', blue: '#315df8', green: '#3f8c66', bar: '#e9edf5', soft: '#f6f8fd'};
 const font = (px, w = 500) => `${w} ${px}px ${FF}`;
 const wrapT = (ctx, text, max) => { const out = []; for (const para of String(text || '').split('\n')) { let line = ''; for (const ch of [...para]) { const t = line + ch; if (line && ctx.measureText(t).width > max) { const sp = line.lastIndexOf(' '); if (sp > 0 && line.length - sp < 14) { out.push(line.slice(0, sp)); line = line.slice(sp + 1) + ch; } else { out.push(line); line = ch; } } else line = t; } out.push(line); } return out; };
 const paint = (ctx, dry) => {
  let y = 0;
  const text = (s, x, yy, f, col, align = 'left') => { if (dry) return; ctx.font = f; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, yy); };
  const rect = (x, yy, w, h, col, r = 0) => { if (dry) return; ctx.fillStyle = col; ctx.beginPath(); if (r && ctx.roundRect) ctx.roundRect(x, yy, w, h, r); else ctx.rect(x, yy, w, h); ctx.fill(); };
  const bar = (x, yy, w, pct) => { rect(x, yy, w, 6, C.bar, 3); if (pct > 0) rect(x, yy, Math.max(6, w * Math.min(100, pct) / 100), 6, pct >= 100 ? C.green : C.blue, 3); };
  // 시간(11-09, 사용자 '복사하면 시간 표기가 안 된다'): 시계 + 'nh'를 오른쪽 맞춤으로.
  const clock = (x0, y0, col) => { if (dry) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x0, y0, 5.5, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x0, y0 - 3); ctx.lineTo(x0, y0); ctx.lineTo(x0 + 2.4, y0 + 1.6); ctx.stroke(); ctx.restore(); };
  const hrs = (h, xr, yy, col, w = 700) => { const s = fmtH(h); ctx.font = font(14, w); const tw = ctx.measureText(s).width; text(s, xr, yy, font(14, w), col, 'right'); clock(xr - tw - 10, yy - 5, col); };
  const HW = 64;
  const pill = (x, yy, label, bg, col) => { ctx.font = font(11, 800); const w = ctx.measureText(label).width + 12; rect(x, yy - 12, w, 17, bg, 3); text(label, x + 6, yy, font(11, 800), col); return w; };
  rect(0, 0, W, 84, C.navy);
  text(`${d.name}${d.role ? ` ${d.role}` : ''}`, P, 40, font(24, 800), '#ffffff');
  text(d.dayLabel, P, 64, font(14, 500), '#c8d0ea');
  text('오늘의 업무보고', W - P, 40, font(15, 700), '#ffffff', 'right');
  if (d.savedAt) text(`${d.savedAt} 저장`, W - P, 64, font(13, 500), '#aab6dc', 'right');
  y = 84 + 26;
  const section = (label, total = 0) => { y += 6; rect(P, y - 12, 3, 15, C.blue, 1); text(label, P + 10, y, font(14, 800), C.navy); if (total > 0) { ctx.font = font(13, 800); const s = `합계 ${fmtH(total)}`, tw = ctx.measureText(s).width; text(s, W - P, y, font(13, 800), C.navy, 'right'); clock(W - P - tw - 10, y - 5, C.gray); } y += 10; };
  section('오늘 한 일', d.total || 0);
  if (!d.groups.length) { text('적은 내용이 없어요.', P, y + 18, font(15), C.gray); y += 30; }
  // 칸(11-18, 사용자 '표기가 이상해 · 보기 어렵고 · 전체 100% 중 17%?'): 모든 줄이 같은 시간 칸 · 막대 칸을 쓴다.
  // 업무 머리 % = 그 업무 전체 진행률이라 막대 자리에 '전체'. 세부 업무가 한 줄뿐이면 머리 합계 시간은 생략(같은 숫자 두 번). 업무 없는 줄은 '업무 없이 적은 일' 머리 아래.
  const pctCol = d.groups.some(g => !g.free && g.pct !== null), TR = pctCol ? W - P - 122 : W - P, BX = W - P - 116, BW = 44;
  d.groups.forEach((g, gi) => {
   if (gi > 0) { y += 8; rect(P, y, W - P * 2, 1, C.line); }
   y += 8;
   const showH = g.h > 0 && (g.free ? g.subs.length > 1 : g.subs.length !== 1);
   if (g.title || g.free) {
    const head = g.free ? '업무 없이 적은 일' : g.title, fz = g.free ? 14 : 16;
    ctx.font = font(fz, 800); const tl = wrapT(ctx, head, W - P * 2 - (pctCol ? 122 : 0) - (showH ? HW : 0));
    tl.forEach((l, k) => text(l, P, y + 16 + k * 23, font(fz, 800), g.free ? C.gray : C.navy));
    if (!g.free && g.pct !== null) { text('전체', BX + BW, y + 15, font(11, 700), C.gray, 'right'); text(`${g.pct}%`, W - P, y + 15, font(14, 800), g.pct >= 100 ? C.green : '#4a5a80', 'right'); }
    if (showH) hrs(g.h, TR, y + 15, '#5b6b8f', 700);
    y += 16 + (tl.length - 1) * 23 + 10;
   }
   for (const s of g.subs) {
    const hasP = s.pct !== null && s.pct !== undefined, maxW = TR - (P + 22) - (s.h > 0 ? HW : 8);
    ctx.font = font(15, 500); const sl = wrapT(ctx, s.text, maxW);
    rect(P + 7, y + 6, 5, 5, g.free ? '#a3adbf' : '#7c9cf9', 2.5);
    sl.forEach((l, k) => text(l, P + 22, y + 14 + k * 22, font(15, 500), C.ink));
    if (s.tag) { ctx.font = font(15, 500); const lw = ctx.measureText(sl[sl.length - 1]).width, lab = s.tag === 'new' ? 'New' : '조정됨'; ctx.font = font(11, 800); const pw = ctx.measureText(lab).width + 12, px = P + 22 + lw + 8; if (px + pw <= P + 22 + maxW + 4) pill(px, y + 13 + (sl.length - 1) * 22, lab, s.tag === 'new' ? '#3865e8' : '#fff1dc', s.tag === 'new' ? '#ffffff' : '#b45f06'); }
    if (hasP) { bar(BX, y + 6, BW, s.pct); text(`${s.pct}%`, W - P, y + 14, font(14, 700), s.pct >= 100 ? C.green : C.ink, 'right'); }
    if (s.h > 0) hrs(s.h, TR, y + 14, '#3f4f6b');
    y += 14 + (sl.length - 1) * 22 + 12;
   }
  });
  if (d.links.length) { y += 10; section('링크'); for (const l of d.links) { ctx.font = font(14, 600); const ll = wrapT(ctx, l.label ? `${l.label} · ${l.url}` : l.url, W - P * 2 - 10); ll.forEach((s, i) => text(s, P, y + 16 + i * 20, font(14, 600), C.blue)); y += 16 + (ll.length - 1) * 20 + 8; } }
  for (const [k, label] of [['note', '오늘 업무 메모'], ['next', '내일 할 일 메모']]) { const v = String(d[k] || '').trim(); if (!v) continue; y += 12; section(label); ctx.font = font(15, 500); const ml = wrapT(ctx, v, W - P * 2 - 28); rect(P, y + 6, W - P * 2, ml.length * 22 + 18, C.soft, 6); ml.forEach((s, i) => text(s, P + 14, y + 28 + i * 22, font(15, 500), C.ink)); y += ml.length * 22 + 18 + 10; }
  y += 14; rect(P, y, W - P * 2, 1, C.line); y += 22; text('pocket sync · 디자인팀 보드', W - P, y, font(12, 600), C.gray, 'right'); y += 16;
  return y;
 };
 const probe = document.createElement('canvas').getContext('2d');
 const H = Math.ceil(paint(probe, true));
 const cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S;
 const ctx = cv.getContext('2d'); ctx.scale(S, S); ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
 paint(ctx, false);
 return await new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('이미지를 만들지 못했어요.'))), 'image/png'));
}
function TeamReport({reports, tasks, comments, me, busy, onAct, onCheck, onProgress, onCreate = null, onComment, onMark, onEditComment, onDeleteComment, onOpenTask, onAvatar, seats = SEATS, viewOnly = false, initialDay = '', focus = null}) {
 const [calOpen, setCalOpen] = useState(false);
 const [day, setDay] = useState(() => (initialDay && initialDay <= today() ? initialDay : today())), [text, setText] = useState('');
 // 오늘 한 일 고르기 창(11-05): null | {focus: 펼쳐 보일 업무 id, draft: 그 업무 추가 칸에 미리 적어 둘 글}. 다른 날로 가면 닫는다.
 const [wp, setWp] = useState(null), [noteFor, setNoteFor] = useState(null);
 useEffect(() => { setWp(null); }, [day]);
 // 자유롭게 적은 줄을 나중에 업무에 잇기: {lineId, proj, how('new' | 세부 업무 id | 'none'), pct}
 const [linking, setLinking] = useState(null);
 // 링크모음에서 열었을 때: 그 사람 카드에서 링크가 있는 곳(링크 칩 · 메모 · 댓글)을 표시하고 스크롤한다. 다른 날로 가면 지운다.
 const gridRef = useRef(null);
 useEffect(() => {
  if (!focus || !focus.url || focus.day !== day) return;
  let undo = () => {};
  const tm = setTimeout(() => { const g = gridRef.current; if (!g) return; const card = [...g.querySelectorAll('article.tb-rep')].find(a => (focus.seat && a.getAttribute('data-seat') === focus.seat) || (focus.name && a.getAttribute('data-name') === focus.name)); undo = markLinks(card || g, focus.url, card ? '.tb-person-head' : ''); }, 90);
  return () => { clearTimeout(tm); undo(); };
 }, [focus, day]);
 const vis = seats.filter(s => repCanSee(s.key, me));
 // 작성 숫자 · 달력: 이현성 화면은 지금처럼 모두(이현성 포함), 그 밖에는 볼 수 있는 디자이너만(강승연 = 자기 + 안은지, 안은지 = 자기, A·B 사람은 없음 → 숨김).
 const tally = me.name === ADMIN_NAME ? vis : vis.filter(s => s.name !== ADMIN_NAME);
 const people = [...vis].sort((a, b) => Number(b.key === me.id) - Number(a.key === me.id) || Number(a.name === ADMIN_NAME) - Number(b.name === ADMIN_NAME));
 const repOf = seat => reports.find(r => r.seat === seat && r.day === day);
 const my = repOf(me.id) || {lines: [], links: [], note: '', next: ''};
 const isToday = day === today();
 const taskOf = id => tasks.find(x => x.id === id);
 const projLine = l => !!l.task_id && !l.check_id && String(l.text || '').startsWith(l.task_title || '\u0000');
 const pctOpts = v => [...new Set([0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, v])].sort((a, b) => a - b);
 // 프로젝트 후보: 진행 중인 업무 + 이날 끝낸 업무. 내 업무 먼저.
 const cand = tasks.filter(x => x.status !== 'done' || inSeoul(x.done_at) === day);
 const mineT = cand.filter(x => teamHas(x, me.name)).sort(teamOrder), otherT = cand.filter(x => !teamHas(x, me.name)).sort(teamOrder);
 const usedIn = id => new Set(my.lines.filter(l => l.task_id === id && l.check_id).map(l => l.check_id));
 const projIn = id => my.lines.some(l => l.task_id === id && !l.check_id);
 // 오늘 내가 바꾼 업무(11-05: 예전 '오늘 손댄 업무' 줄 대신 고르기 창에서 '오늘 손댐' 표시 · 묶음 맨 위 · 펼침)
 const touched = x => inSeoul(x.updated_at) === day && x.updated_by === me.id;
 const projOnly = x => ({id: newCheckId(), text: x.title, task_id: x.id, task_title: x.title, check_id: '', pct: x.progress || 0});
 // 비슷한 업무 찾기: 적은 글과 업무 제목 · 세부 업무 이름에서 겹치는 낱말(2자 이상, '진행' 같은 흔한 말 제외) 수로 고른다.
 const similar = text => teamSimilar(text, cand);
 const startLink = (l, projId) => setLinking({lineId: l.id, proj: projId || '', how: 'new', pct: 0});
 // 잇기: 새 세부 업무로 추가(이 줄 이름 그대로) / 이미 있는 세부 업무로 기록 / 세부 업무 없이 업무에만 묶기.
 async function doLink(l) {
  const lk = linking, t = lk && taskOf(lk.proj); if (!t || busy) return;
  const put = fields => onAct(day, cur => ({lines: cur.lines.map(x => x.id === l.id ? {...x, task_id: t.id, task_title: t.title, ...fields} : x)}), `‘${t.title}’에 이었어요.`);
  try {
   if (lk.how === 'new') { const cid = newCheckId(); await onCheck(t, {type: 'addOne', id: cid, text: l.text.slice(0, 200), pct: lk.pct}); await put({check_id: cid, pct: lk.pct}); }
   else if (lk.how === 'none') await put({check_id: '', pct: null});
   else { const c = t.checklist.find(x => x.id === lk.how); if (!c) return; if (c.pct !== lk.pct) await onCheck(t, {type: 'pct', cid: c.id, pct: lk.pct}); await put({check_id: c.id, pct: lk.pct, text: c.text}); }
   setLinking(null);
  } catch {}
 }
 // 한 줄로 적다가 비슷한 업무를 고르면: 고르기 창을 그 업무에 펼쳐 열고, 적은 글을 그 업무 세부 업무 추가 칸에 넣어 둔다(Enter로 추가 → 바로 골라짐).
 const toProj = x => setWp({focus: x.id, draft: text.trim().slice(0, 200)});
 // 저장하기 때 함께 넣을 '추가 전 줄': 업무 없이 한 줄로 적어 두고 추가를 누르지 않은 글.
 const pendingLabel = text.trim();
 async function addEntry() {
  const t = text.trim().slice(0, 300); if (busy || !t) return;
  await onAct(day, cur => ({lines: [...cur.lines, {id: newCheckId(), text: t, task_id: '', task_title: '', check_id: '', pct: null}]}), '');
  setText('');
 }
 // 고르기 창에서 넣기(11-05): 오늘 %를 바꾼 것은 업무에 먼저(업무마다 한 번에), 보고 줄은 한 번에 넣는다(그사이 이미 들어간 줄은 건너뜀).
 async function insertPicks(list) {
  const byTask = new Map();
  for (const p of list) if (p.c && p.c.pct !== p.pct) { const g = byTask.get(p.x.id) || {x: p.x, map: {}}; g.map[p.c.id] = p.pct; byTask.set(p.x.id, g); }
  for (const g of byTask.values()) await onCheck(g.x, {type: 'pcts', map: g.map});
  for (const p of list) if (!p.c && onProgress && !p.x.checklist.length && (p.x.progress || 0) !== p.pct) await onProgress(p.x, p.pct);
  const tByTask = new Map();
  for (const p of list) if (p.c && (p.h || 0) !== tlDay(p.c.time_log, me.name, day)) { const g = tByTask.get(p.x.id) || {x: p.x, map: {}}; g.map[p.c.id] = p.h || 0; tByTask.set(p.x.id, g); }
  for (const g of tByTask.values()) await onCheck(g.x, {type: 'tlogs', name: me.name, day, map: g.map});
  for (const p of list) if (!p.c && (p.h || 0) !== tlDay(p.x.time_log, me.name, day)) await onCheck(p.x, {type: 'tlog', name: me.name, day, h: p.h || 0});
  await onAct(day, cur => {
   const has = p => cur.lines.some(l => l.task_id === p.x.id && (p.c ? l.check_id === p.c.id : !l.check_id));
   const add = list.filter(p => !has(p)).map(p => (p.c ? {id: newCheckId(), text: p.c.text, task_id: p.x.id, task_title: p.x.title, check_id: p.c.id, pct: p.pct} : {...projOnly(p.x), pct: p.pct}));
   return {lines: [...cur.lines, ...add]};
  }, `오늘 한 일에 ${list.length}개를 넣었어요.`);
 }
 // 고르기 창에서 세부 업무 바로 추가 · 고치기 · 지우기. 고치면 오늘 내 보고에 이미 넣은 그 줄의 이름 · %도 같이.
 async function addSubTo(t, name) {
  const cid = newCheckId(); await onCheck(t, {type: 'addOne', id: cid, text: name, pct: 0});
  if (wp && wp.draft && wp.focus === t.id && name === wp.draft && text.trim().slice(0, 200) === wp.draft) setText('');
  return cid;
 }
 async function saveSubOf(t, c, {text: name, pct}) {
  await onCheck(t, {type: 'update', cid: c.id, text: name, pct});
  if (my.lines.some(l => l.task_id === t.id && l.check_id === c.id)) await onAct(day, cur => ({lines: cur.lines.map(l => (l.task_id === t.id && l.check_id === c.id ? {...l, text: name, pct} : l))}), '');
  toast.success('세부 업무를 고쳤어요.');
 }
 async function removeSubOf(t, c) { if (!confirm(`‘${c.text}’ 세부 업무를 지울까요? 이 업무의 세부 업무 목록에서 빠져요.`)) return false; await onCheck(t, {type: 'remove', cid: c.id}); return true; }
 // 고르기 창 '추가하기' → 새 업무(내 업무 · 진행 중 · 오늘 시작). 만든 업무 id를 돌려준다.
 const addTask = title => onCreate({title, assignee: me.name, status: 'doing', start_on: today(), via: '업무보고에서 추가'});
 const addFreeLine = t => onAct(day, cur => ({lines: [...cur.lines, {id: newCheckId(), text: t, task_id: '', task_title: '', check_id: '', pct: null}]}), '업무 없이 한 줄로 넣었어요.');
 // 복사하기(11-05): 내 그날 보고를 이미지로 클립보드에(카톡에 바로 붙여넣기). 메모는 칸에 적힌 그대로(저장 전이어도).
 async function copyReport(card) {
  const memo = k => { const el = card && card.querySelector(`[data-memo="${k}"] textarea`); return el ? String(el.value || '') : null; };
  // 시간(11-09): 줄마다 이날 내 시간, 업무 머리 = 이날 그 업무 합계, 맨 위 = 이날 합계.
  const groups = groupsOf(my).map(g => { const t = g.k ? taskOf(g.k) : null; if (!g.k) return {title: '', free: true, pct: null, h: 0, subs: g.lines.map(l => ({text: l.text, pct: null, tag: '', h: Number(l.h) || 0}))}; const subs = g.lines.filter(l => !projLine(l)).map(l => { const c = t && l.check_id ? t.checklist.find(x => x.id === l.check_id) : null; return {text: c ? c.text : l.text, pct: c && isToday ? c.pct : l.pct, tag: c ? checkTag(c) : '', h: c ? tlDay(c.time_log, me.name, day) : 0}; }); return {title: t ? t.title : (g.lines[0].task_title || '지워진 업무'), pct: t ? (t.progress || 0) : null, h: subs.reduce((a, x) => a + x.h, t && g.lines.some(projLine) ? tlDay(t.time_log, me.name, day) : 0), subs}; });
  const d = {total: dayTotal(my, me.name), name: me.name, role: TEAM_ROLES[me.name] || '', dayLabel: `${Number(day.slice(5, 7))}월 ${Number(day.slice(8))}일 (${'일월화수목금토'[new Date(day + 'T12:00:00Z').getUTCDay()]})`, savedAt: my.updated_at ? teamClock(my.updated_at) : '', groups, links: my.links || [], note: memo('note') ?? my.note, next: memo('next') ?? my.next};
  const how = await copyImage(() => reportPng(d), `업무보고-${me.name}-${day}.png`);
  if (how === 'copied') toast.success('업무보고를 이미지로 복사했어요. 카톡 대화창에 붙여넣기(Ctrl+V · ⌘V) 하면 돼요.'); else toast.info('이 브라우저는 이미지 복사가 안 돼서 파일로 저장했어요. 카톡에 파일로 보내 주세요.');
 }
 // 업무보고 시간(11-09): 이 사람 · 이날 칸. 줄을 빼면 그 칸도 지운다(남겨 두면 보고에 없는 시간이 KPI에 섞임).
 async function setDayHours(t, c, who, h) { try { if (c && tlDay(c.time_log, who, day) !== h) await onCheck(t, {type: 'tlog', cid: c.id, name: who, day, h}); } catch {} }
 async function setTaskDayHours(t, who, h) { try { if (t && tlDay(t.time_log, who, day) !== h) await onCheck(t, {type: 'tlog', name: who, day, h}); } catch {} }
 async function removeLines(ls, t, who) {
  const ids = new Set(ls.map(l => l.id));
  try { if (t && onCheck) for (const l of ls) { if (projLine(l)) { if (tlDay(t.time_log, who, day) > 0) await onCheck(t, {type: 'tlog', name: who, day, h: 0}); continue; } const c = l.check_id ? t.checklist.find(x => x.id === l.check_id) : null; if (c && tlDay(c.time_log, who, day) > 0) await onCheck(t, {type: 'tlog', cid: c.id, name: who, day, h: 0}); } } catch {}
  await onAct(day, cur => ({lines: cur.lines.filter(x => !ids.has(x.id))}), '');
 }
 async function saveNote(t, c, note) { setNoteFor(null); try { await onCheck(t, {type: 'note', cid: c.id, note}); } catch {} }
 async function setLinePct(l, t, c, v) { try { if (c && c.pct !== v) await onCheck(t, {type: 'pct', cid: c.id, pct: v}); await onAct(day, cur => ({lines: cur.lines.map(x => x.id === l.id ? {...x, pct: v} : x)}), ''); } catch {} }
 // 저장하기: 지금 칸에 적혀 있는 것(추가 전인 오늘 한 일, 두 메모)을 한 번에 저장한다. 버튼을 눌러도 입력 칸 포커스가 빠지지 않게 해 두 번 저장되며 겹치지 않게 한다.
 async function saveAll(card) {
  const memo = k => { const el = card && card.querySelector(`[data-memo="${k}"] textarea`); return el ? String(el.value || '').trim().slice(0, 3000) : null; };
  const note = memo('note'), next = memo('next');
  try {
   if (pendingLabel) await addEntry();
   await onAct(day, () => ({...(note !== null ? {note} : {}), ...(next !== null ? {next} : {})}), '업무보고를 저장했어요.');
   const a = document.activeElement; if (a && card && card.contains(a) && a.blur) a.blur();
  } catch {}
 }
 const groupsOf = r => { const gs = []; (r ? r.lines : []).forEach(l => { const k = l.task_id || ''; let g = gs.find(x => x.k === k); if (!g) { g = {k, lines: []}; gs.push(g); } g.lines.push(l); }); return [...gs.filter(g => g.k), ...gs.filter(g => !g.k)]; };
 const countOf = r => groupsOf(r).reduce((n, g) => n + (g.k ? Math.max(1, g.lines.filter(l => !projLine(l)).length) : g.lines.length), 0);
 const xBtn = (label, fn) => html`<button type="button" class="link-chip-x" aria-label=${label} title=${label} disabled=${busy} onClick=${fn}>${I('X', 12)}</button>`;
 const pctPick = (v, set, label, cls = '') => html`<${PctPop} cls=${cls} value=${v} label=${label} head=${label.replace(/^[^:]*: /, '')} disabled=${busy} onChange=${n => set(Number(n))} />`;
 const pctView = (v, set, label) => set ? html`<span class=${cx('tb-rep-pct', v >= 100 && 'full')}><span class="tb-rep-pct-bar"><i style=${`width:${v}%`}></i></span>${pctPick(v, set, label)}</span>` : html`<span class=${cx('tb-rep-pct ro', v >= 100 && 'full')}><span class="tb-rep-pct-bar"><i style=${`width:${v}%`}></i></span><b>${v}%</b></span>`;
 // 업무 머리 줄 %(11-18, 사용자 '전체 100% 중 17%를 했다는 거야? · 직관적으로'): 그 업무 전체 진행률(세부 업무 평균)이라 막대 자리에 '전체'를 붙여 세부 업무 %와 구분한다.
 const wholePct = v => html`<span class=${cx('tb-rep-pct ro whole', v >= 100 && 'full')} title="업무 전체 진행률 (세부 업무 평균)"><span class="tb-rep-whole">전체</span><b>${v}%</b></span>`;
 // 줄 맞춤(11-05, 사용자 '삐뚤빼뚤한 거 맞춰 줘'): 머리 줄 · 세부 업무 줄이 같은 칸(앞 16px · 이름 · [시간 · 특이사항] · % · 버튼)을 쓴다.
 // 칸 너비는 사람 카드마다 같다(me = 내 카드, tn = 시간 · 특이사항 칸이 있음).
 const subLine = (l, t, isMe, show, who) => {
  const c = t && l.check_id ? t.checklist.find(x => x.id === l.check_id) : null, v = c && isToday ? c.pct : l.pct, name = c ? c.text : l.text, edit = isMe && !!c && !!onCheck, nk = c ? `${t.id}:${c.id}` : '';
  // 시간(11-09) = 이 사람 · 이날 칸(세부 업무 time_log). 특이사항은 세부 업무에 하나.
  const tn = show.t || show.n ? html`<span class="tb-rep-tn">${show.t ? html`<${RepHours} value=${c ? tlDay(c.time_log, who, day) : 0} edit=${edit} busy=${busy} who=${who} day=${day} log=${c ? c.time_log : null} label=${`이날 시간: ${name}`} onChange=${h => setDayHours(t, c, who, h)} />` : ''}${show.n ? (c ? html`<${CheckNoteBtn} c=${c} editable=${edit} busy=${busy} open=${noteFor === nk} onNote=${() => setNoteFor(k => (k === nk ? null : nk))} />` : html`<span class="check-note-btn ro"></span>`) : ''}</span>` : '';
  return html`<li key=${l.id} class="tb-rep-row"><span class="tb-rep-lead"><span class="tb-rep-dot"></span></span><div class="tb-rep-subtext"><${TeamText} text=${name} />${c && html`<${CheckTag} c=${c} />`}${c && cSeenName(c.by) ? html`<small>${cSeenName(c.by)}</small>` : ''}</div><span class="tb-rep-ctl">${tn}${v !== null && v !== undefined ? pctView(v, edit ? n => setLinePct(l, t, c, n) : null, `진행률: ${name}`) : html`<span class="tb-rep-pct none"></span>`}</span>${isMe ? html`<span class="tb-rep-acts">${xBtn('빼기', () => removeLines([l], t, who))}</span>` : ''}${edit && noteFor === nk ? html`<${CheckNote} c=${c} busy=${busy} onClose=${() => setNoteFor(null)} onSave=${note => saveNote(t, c, note)} />` : c && c.note ? html`<${CheckNoteLine} note=${c.note} onClick=${edit ? () => setNoteFor(nk) : null} />` : ''}</li>`;
 };
 const projView = (g, isMe, show, who) => {
  const t = taskOf(g.k), title = t ? t.title : (g.lines[0].task_title || '지워진 업무'), subs = g.lines.filter(l => !projLine(l)), prog = t ? (t.progress || 0) : null;
  const canProg = isMe && t && !t.checklist.length && onProgress, projL = g.lines.find(projLine);
  // 머리 줄 시간(11-09): 세부 업무 줄이 없고 업무만 고른 줄이면 그 업무에 바로 적는 칸(고르기), 아니면 이 사람이 이날 이 업무에 쓴 시간 합계.
  const own = !subs.length && !!projL && !!t, dayT = t ? subs.reduce((a, l) => { const c = l.check_id ? t.checklist.find(x => x.id === l.check_id) : null; return a + (c ? tlDay(c.time_log, who, day) : 0); }, projL ? tlDay(t.time_log, who, day) : 0) : 0;
  return html`<section class="tb-rep-proj" key=${g.k}>
   <div class="tb-rep-proj-head tb-rep-row"><span class="tb-rep-lead tb-rep-proj-ico">${I('Layers3', 13)}</span><button type="button" class="tb-rep-proj-title" disabled=${!t} title=${t ? '업무 열기' : '지워진 업무예요'} onClick=${() => t && onOpenTask(t.id)}>${title}</button><span class="tb-rep-ctl">${show.t || show.n ? html`<span class="tb-rep-tn">${show.t ? (own ? html`<${RepHours} value=${dayT} edit=${isMe && !!onCheck} busy=${busy} who=${who} day=${day} label=${`이날 시간: ${title}`} onChange=${h => setTaskDayHours(t, who, h)} />` : html`<span class=${cx('check-time ro sum', dayT > 0 && subs.length > 1 && 'set')} title=${dayT && subs.length > 1 ? `이날 이 업무에 쓴 시간 합계 ${dayT}시간` : ''}>${dayT && subs.length > 1 ? html`${I('Clock', 12)}<b>${fmtH(dayT)}</b>` : ''}</span>`) : ''}${show.n ? html`<span class="check-note-btn ro"></span>` : ''}</span>` : ''}${prog !== null ? (canProg ? pctView(prog, v => onProgress(t, v), `업무 진행률: ${title}`) : wholePct(prog)) : html`<span class="tb-rep-pct none"></span>`}</span>${isMe ? html`<span class="tb-rep-acts">${t && onCheck ? html`<button type="button" class="tb-rep-proj-more" aria-label=${`세부 업무 더 고르기: ${title}`} title="이 업무에서 세부 업무 더 고르기 · 새로 적기" disabled=${busy} onClick=${() => setWp({focus: t.id, draft: ''})}>${I('ListTree', 14)}</button>` : ''}${xBtn('이 프로젝트 줄 모두 빼기', () => removeLines(g.lines, t, who))}</span>` : ''}</div>
   ${subs.length > 0 && html`<ul class="tb-rep-subs">${subs.map(l => subLine(l, t, isMe, show, who))}</ul>`}
  </section>`;
 };
 // 시간 · 특이사항 칸: 내 카드에서 세부 업무 줄이 있으면 늘, 남의 카드는 적힌 게 있을 때만.
 const showOf = (gs, isMe, who) => {
  let linked = false, subs = false, ht = false, hn = false;
  let free = false;
  for (const g of gs) { if (!g.k) { free = true; if (g.lines.some(l => Number(l.h) > 0)) ht = true; continue; } const t = taskOf(g.k); if (!t) continue; if (g.lines.some(projLine)) { linked = true; if (tlDay(t.time_log, who, day) > 0) ht = true; } for (const l of g.lines) { const c = !projLine(l) && l.check_id ? t.checklist.find(x => x.id === l.check_id) : null; if (!c) continue; linked = true; subs = true; if (tlDay(c.time_log, who, day) > 0) ht = true; if (c.note) hn = true; } }
  return {t: ht || (isMe && (linked || free) && !!onCheck), n: hn || (isMe && subs && !!onCheck)};
 };
 // 이 사람이 이날 쓴 시간 합계(세부 업무 · 업무에 바로 · 업무 없는 줄).
 const dayTotal = (r, who) => groupsOf(r).reduce((a, g) => { const t = g.k ? taskOf(g.k) : null; return a + g.lines.reduce((b, l) => { if (!g.k) return b + (Number(l.h) || 0); if (!t) return b; if (projLine(l)) return b + tlDay(t.time_log, who, day); const c = l.check_id ? t.checklist.find(x => x.id === l.check_id) : null; return b + (c ? tlDay(c.time_log, who, day) : 0); }, 0); }, 0);
 const linkPanel = l => {
  const lk = linking, t = lk.proj ? taskOf(lk.proj) : null, used = t ? usedIn(t.id) : new Set(), items = t ? t.checklist.filter(c => !used.has(c.id)) : [];
  const top = similar(l.text), seen = new Set(top.map(x => x.id));
  const projOpts = [...top.map(x => ({value: x.id, label: x.title, meta: projMeta(x, !teamHas(x, me.name)), pct: x.progress || 0, group: '비슷한 업무'})), ...mineT.filter(x => !seen.has(x.id)).map(x => ({value: x.id, label: x.title, meta: projMeta(x, false), pct: x.progress || 0, group: '내 업무'})), ...otherT.filter(x => !seen.has(x.id)).map(x => ({value: x.id, label: x.title, meta: projMeta(x, true), pct: x.progress || 0, group: '다른 업무'}))];
  const howOpts = [{value: 'new', label: '새 세부 업무로 추가', meta: `‘${l.text.slice(0, 40)}’ 이름 그대로`}, ...items.map(c => ({value: c.id, label: c.text, meta: cSeenName(c.by) || '', pct: c.pct, group: '이미 있는 세부 업무로 기록'})), {value: 'none', label: '세부 업무 없이 업무에만 묶기', meta: '% 없이 그 업무 아래에 둬요', group: '그 밖에'}];
  return html`<div class="tb-rep-link" role="group" aria-label="업무에 잇기">
   <div class="tb-rep-link-head">${I('Link2', 13)}<b>업무에 잇기</b><small>${l.text}</small></div>
   <${Pick} class="tb-rep-sel proj" label="이을 업무" placeholder="이을 업무 고르기" value=${lk.proj} disabled=${busy} options=${projOpts} onChange=${v => setLinking(k => ({...k, proj: v, how: 'new', pct: 0}))} />
   ${t && html`<div class="tb-rep-form-row"><${Pick} class="tb-rep-sel sub" label="잇는 방식" value=${lk.how} disabled=${busy} options=${howOpts} onChange=${v => setLinking(k => ({...k, how: v, pct: v === 'new' || v === 'none' ? k.pct : ((items.find(c => c.id === v) || {}).pct || 0)}))} />${lk.how !== 'none' ? pctPick(lk.pct, v => setLinking(k => ({...k, pct: v})), '진행률', 'tb-rep-sel pct') : ''}</div>`}
   <div class="tb-rep-link-actions"><button type="button" class="text-button" onClick=${() => setLinking(null)}>취소</button><button type="button" class="primary-button" disabled=${busy || !t} onClick=${() => doLink(l)}>${I('Link2', 14)}잇기</button></div>
  </div>`;
 };
 // 업무 없는 줄(11-18, 사용자 '레이아웃이 어떻게 되는 거야 · 표기가 이상해 · 보기 어렵고'): 예전에는 바로 위 업무의 세부 업무처럼 보이고 시간이 % 칸 자리(맨 오른쪽)에 있었다.
 // → 업무 묶음과 같은 상자에 '업무 없이 적은 일' 머리를 달고, 줄은 같은 칸(앞 점 · 이름 · 시간 칸 · 빈 % 칸 · 버튼)을 쓴다. 업무에 잇기는 버튼 칸의 아이콘(추천이 있으면 이름 아래 칩).
 const freeRow = (l, isMe, show, who) => {
  const can = isMe && !!onCheck, open = can && linking && linking.lineId === l.id, sug = can && !open ? similar(l.text)[0] : null, h = Number(l.h) || 0;
  return html`<li key=${l.id} class=${cx('tb-rep-row tb-rep-freerow', open && 'linking')}><span class="tb-rep-lead"><span class="tb-rep-dot"></span></span>
   <div class="tb-rep-free"><${TeamText} text=${l.text} />${sug ? html`<button type="button" class="tb-rep-sug" disabled=${busy} title="이 업무에 이어서 세부 업무 · %로 남기기" onClick=${() => startLink(l, sug.id)}>${I('Sparkles', 11)}<span>${sug.title}</span><em>에 잇기</em></button>` : ''}</div>
   <span class="tb-rep-ctl">${show.t || show.n ? html`<span class="tb-rep-tn">${show.t ? (isMe ? html`<${RepHours} value=${h} edit=${true} busy=${busy} who=${who} day=${day} label=${`이날 시간: ${l.text}`} onChange=${hh => onAct(day, cur => ({lines: cur.lines.map(x => (x.id === l.id ? {...x, h: hh} : x))}), '')} />` : html`<span class=${cx('check-time ro', h > 0 && 'set')}>${h > 0 ? html`${I('Clock', 12)}<b>${fmtH(h)}</b>` : ''}</span>`) : ''}${show.n ? html`<span class="check-note-btn ro"></span>` : ''}</span>` : ''}<span class="tb-rep-pct none"></span></span>
   ${isMe ? html`<span class="tb-rep-acts">${can && !open ? html`<button type="button" class="tb-rep-proj-more" aria-label=${`업무에 잇기: ${l.text}`} title="업무에 잇기 · 세부 업무 · %로 남기기" disabled=${busy} onClick=${() => startLink(l, sug ? sug.id : '')}>${I('Link2', 14)}</button>` : ''}${xBtn('빼기', () => onAct(day, cur => ({lines: cur.lines.filter(x => x.id !== l.id)}), ''))}</span>` : ''}
   ${open ? linkPanel(l) : ''}</li>`;
 };
 const freeView = (g, isMe, show, who) => {
  const sum = g.lines.reduce((a, l) => a + (Number(l.h) || 0), 0), many = g.lines.length > 1;
  return html`<section class="tb-rep-proj tb-rep-freebox" key="free">
   <div class="tb-rep-proj-head tb-rep-row"><span class="tb-rep-lead tb-rep-proj-ico">${I('NotebookPen', 13)}</span><span class="tb-rep-proj-title plain">업무 없이 적은 일</span>${show.t && sum > 0 && many ? html`<span class="tb-rep-ctl"><span class="tb-rep-tn"><span class="check-time ro sum set" title=${`업무 없이 적은 일 합계 ${sum}시간`}>${I('Clock', 12)}<b>${fmtH(sum)}</b></span>${show.n ? html`<span class="check-note-btn ro"></span>` : ''}</span><span class="tb-rep-pct none"></span></span>` : html`<span></span>`}${isMe ? html`<span class="tb-rep-acts"></span>` : ''}</div>
   <ul class="tb-rep-subs">${g.lines.map(l => freeRow(l, isMe, show, who))}</ul>
  </section>`;
 };
 const workView = (r, isMe, who) => { const gs = groupsOf(r), show = showOf(gs, isMe, who); return gs.length ? html`<${RepWork} cls=${cx('tb-rep-work', isMe && 'me', (show.t || show.n) && 'tn')}>${gs.map(g => (g.k ? projView(g, isMe, show, who) : freeView(g, isMe, show, who)))}<//>` : ''; };
 const projMeta = (x, who) => [statuses[x.status], x.due ? dDay(x.due).label : '', who ? teamWho(x.assignee) : ''].filter(Boolean).join(' · ');
 // 오늘 한 일 적기(11-05): 큰 버튼 = 고르기 창(업무 → 세부 업무를 한눈에, 여러 개 한 번에), 아래 칸 = 업무에 없는 일 한 줄.
 const nSubs = mineT.reduce((a, x) => a + x.checklist.length, 0);
 const pickBtn = (off = '') => html`<button type="button" class="tb-wp-open" disabled=${!!off || busy} title=${off || '업무와 세부 업무를 한눈에 보고 오늘 한 일을 골라요'} onClick=${() => setWp({focus: '', draft: ''})}><span class="tb-wp-ico">${I('ListTree', 16)}</span><span class="tb-wp-main"><strong>업무 · 세부 업무에서 고르기</strong><small>${off || (mineT.length ? `내 업무 ${mineT.length}개 · 세부 업무 ${nSubs}개 · 여러 개를 한 번에` : '업무 목록에서 오늘 한 일을 골라요')}</small></span>${I('ChevronRight', 16)}</button>`;
 const form = html`<div class="tb-rep-form">
  ${pickBtn()}
  <form class="tb-rep-form-row" onSubmit=${async e => { e.preventDefault(); try { await addEntry(); } catch {} }}><input maxLength="300" aria-label="오늘 한 일" placeholder="업무에 없는 일은 한 줄로 적고 Enter" value=${text} onInput=${e => setText(e.target.value)} /><button class="secondary-button" disabled=${busy || !text.trim()}>추가</button></form>
  ${onCheck && text.trim().length >= 2 && (list => list.length ? html`<div class="tb-rep-hint">${I('Sparkles', 12)}<span>비슷한 업무에 이어 적기</span>${list.map(x => html`<button type="button" key=${x.id} class="chip" title="이 업무의 새 세부 업무로 적어요" onClick=${() => toProj(x)}>${x.title}</button>`)}</div>` : '')(similar(text))}
 </div>`;
 const formOff = off => html`<div class="tb-rep-form is-off" title=${off}>${pickBtn(off)}<div class="tb-rep-form-row"><input disabled aria-label="오늘 한 일" placeholder=${off} /><button type="button" class="secondary-button" disabled>추가</button></div></div>`;
 return html`<section class="tb-report">
  <div class="tb-rep-bar"><button type="button" class="icon-button" aria-label="이전 날" onClick=${() => setDay(offsetDate(day, -1))}>${I('ChevronLeft', 16)}</button><strong>${teamDay(day)} 업무보고</strong><button type="button" class="icon-button" aria-label="다음 날" disabled=${day >= today()} onClick=${() => setDay(offsetDate(day, 1))}>${I('ChevronRight', 16)}</button>${tally.length > 0 && html`<button type="button" class=${cx('tb-rep-cal', calOpen && 'on')} aria-label="작성 현황 달력" title="작성 현황 달력 · 날짜를 눌러 그날 보고로" aria-expanded=${calOpen} onClick=${() => setCalOpen(v => !v)}>${I('CalendarDays', 16)}<span>작성 현황</span></button>`}${day !== today() && html`<button type="button" class="text-button" onClick=${() => setDay(today())}>오늘로</button>`}${calOpen && tally.length > 0 && html`<${ReportCalendar} reports=${reports} seats=${tally} day=${day} onPick=${d => { setDay(d); setCalOpen(false); }} onClose=${() => setCalOpen(false)} />`}${tally.length > 0 && html`<small>${reports.filter(r => r.day === day && r.lines.length && tally.some(s => s.key === r.seat)).length}/${tally.length}명 작성</small>`}</div>
  <div class="tb-rep-grid" ref=${gridRef}>${people.map(s => { const r = repOf(s.key), isMe = !viewOnly && s.key === me.id, rid = r ? r.id : `C-rep-${s.key}-${day}`, cs = comments.filter(c => c.item_id === rid).sort((a, b) => a.created_at.localeCompare(b.created_at)), off = viewOnly && s.key === me.id ? '디자인팀 보드에서 쓸 수 있어요' : `${s.name}님만 쓸 수 있어요`; if (!isMe && !r && !cs.length && s.name === ADMIN_NAME) return null; return html`<article class=${cx('tb-rep', isMe && 'mine')} key=${s.key} data-seat=${s.key} data-name=${s.name}>
   <div class="tb-person-head"><${Av} name=${s.name} editable=${!viewOnly && (isMe || me.name === ADMIN_NAME)} busy=${busy} onPick=${f => onAvatar(f, s.name)} /><div><strong>${s.name}<${RoleTag} name=${s.name} />${isMe ? ' (나)' : ''}</strong><small>${r && (r.lines.length || r.note || r.next || r.links.length) ? `${r.lines.length ? `${countOf(r)}건 · ` : '메모 · '}${teamClock(r.updated_at)} 수정` : '아직 작성 전'}</small></div></div>
   <div class="tb-sub"><span>오늘 한 일</span>${(tot => (tot > 0 ? html`<small class="tb-rep-dayh" title="이날 쓴 시간 합계">${I('Clock', 12)}합계 ${fmtH(tot)}</small>` : ''))(dayTotal(r, s.name))}</div>
   ${workView(r, isMe, s.name)}
   ${isMe ? html`<${Fragment}>
    ${form}
   <//>` : formOff(off)}
   <div class="tb-sub"><span>링크</span></div>
   ${isMe ? html`<${LinkChips} wide=${true} links=${my.links} editable=${true} busy=${busy} max=${20} addLabel="링크 공유" idPrefix=${'rep-' + day} onAdd=${l => onAct(day, cur => ({links: [...cur.links, {id: newCheckId(), label: l.label, url: l.url, shared_by: me.name, shared_at: nowIso()}]}), '')} onRemove=${i => onAct(day, cur => ({links: cur.links.filter((_, k) => k !== i)}), '')} />` : r && r.links.length ? html`<${LinkChips} wide=${true} links=${r.links} editable=${false} />` : html`<div class="link-chips wide tb-link-off"><button type="button" class="link-chip add" disabled title=${off}>${I('Plus', 13)}링크 공유</button></div>`}
   <div class="tb-sub"><span>오늘 업무 메모</span></div>
   ${isMe ? html`<${MemoBox} hKey="rep-note" field="note"><${AutoText} class="tb-d-body tb-rep-memo" value=${my.note} label="오늘 업무 메모" placeholder="오늘 진행한 업무의 특이사항, 공유할 내용 (선택)" maxLength="3000" disabled=${busy} onCommit=${v => onAct(day, () => ({note: v}), '')} /><//>` : html`<div class=${cx('tb-d-body tb-rep-memo tb-memo-view', !(r && r.note) && 'empty')} aria-readonly="true" title=${off}>${r && r.note ? html`<${TeamText} text=${r.note} />` : '오늘 진행한 업무의 특이사항, 공유할 내용 (선택)'}</div>`}
   <div class="tb-sub"><span>내일 할 일 메모</span></div>
   ${isMe ? html`<${MemoBox} hKey="rep-next" field="next"><${AutoText} class="tb-d-body tb-rep-memo" value=${my.next} label="내일 할 일 메모" placeholder="내일 이어서 할 일, 미리 준비할 것 (선택)" maxLength="3000" disabled=${busy} onCommit=${v => onAct(day, () => ({next: v}), '')} /><//>` : html`<div class=${cx('tb-d-body tb-rep-memo tb-memo-view', !(r && r.next) && 'empty')} aria-readonly="true" title=${off}>${r && r.next ? html`<${TeamText} text=${r.next} />` : '내일 이어서 할 일, 미리 준비할 것 (선택)'}</div>`}
   ${!isMe && html`<div class="tb-rep-save is-off"><small>${r && r.updated_at ? `${teamClock(r.updated_at)} 저장됨` : '아직 저장 전'}</small><button type="button" class="primary-button tb-rep-save-btn" disabled title=${viewOnly && s.key === me.id ? '디자인팀 보드에서 저장할 수 있어요' : `${s.name}님만 저장할 수 있어요`}>${I('Check', 15)}저장하기</button></div>`}
   ${isMe && html`<div class="tb-rep-save">${pendingLabel ? html`<small class="tb-rep-pending" title="추가를 누르지 않은 줄이에요. 저장하기를 누르면 함께 들어가요.">추가 전인 ‘${pendingLabel.length > 34 ? pendingLabel.slice(0, 33) + '…' : pendingLabel}’도 함께 저장돼요</small>` : html`<small>${r && r.updated_at ? `${teamClock(r.updated_at)} 저장됨` : '아직 저장 전'}</small>`}<button type="button" class="secondary-button tb-rep-copy" title="내 업무보고를 이미지로 복사해요 · 카톡에 바로 붙여넣기" onMouseDown=${e => e.preventDefault()} onClick=${e => copyReport(e.currentTarget.closest('article'))}>${I('Copy', 15)}복사하기</button><button type="button" class="primary-button tb-rep-save-btn" onMouseDown=${e => e.preventDefault()} onClick=${e => saveAll(e.currentTarget.closest('article'))}>${I('Check', 15)}저장하기</button></div>`}
   <div class="tb-rep-comments"><div class="tb-sub"><span>댓글 ${cs.length || ''}</span></div><${TeamCommentList} cs=${cs} me=${me} busy=${busy} onMark=${onMark} onEdit=${onEditComment} onDelete=${onDeleteComment} />${onComment && html`<${ReplyForm} key=${rid} busy=${busy} label=${`${s.name} 업무보고 댓글`} placeholder=${isMe ? '덧붙일 말 · Shift+Enter 줄바꿈' : viewOnly && me.name !== ADMIN_NAME ? '이현성에게 남길 말 · 디자인팀에는 안 보여요' : `${s.name}님에게 댓글 · Shift+Enter 줄바꿈`} onSend=${t => onComment({id: rid}, t)} />`}</div>
  </article>`; })}</div>
  ${!people.some(s => { const r = repOf(s.key), rid = r ? r.id : `C-rep-${s.key}-${day}`; return (!viewOnly && s.key === me.id) || !!r || s.name !== ADMIN_NAME || comments.some(c => c.item_id === rid); }) && html`<p class="tb-none pad tb-rep-none">디자인팀 업무보고는 이현성만 볼 수 있어요.</p>`}
  ${wp && !viewOnly && onCheck && html`<${WorkPick} mine=${mineT} others=${otherT} usedOf=${usedIn} projIn=${projIn} busy=${busy} focus=${wp.focus} draft=${wp.draft} who=${me.name} day=${day} onClose=${() => setWp(null)} onInsert=${insertPicks} onAddSub=${addSubTo} onSaveSub=${saveSubOf} onRemoveSub=${removeSubOf} onFreeLine=${addFreeLine} onCreate=${onCreate ? addTask : null} similarOf=${similar} isTouched=${touched} />`}
 </section>`;
}

/* ===== 링크모음: 업무 · 업무보고 · 댓글 · 확인 요청에 흩어진 링크를 한곳에 ===== */
// 모으는 곳: 업무에 공유한 링크, A·B 원본 링크, 업무 설명 속 주소, 업무보고 링크 · 메모 속 주소, 댓글 속 주소, 확인 요청 내용 · 답 속 주소.
// 같은 주소는 한 줄로 합치고(끝 / 차이 무시), 어디에서 · 누가 · 언제 공유했는지를 함께 보여준다.
function teamLinkPool({items, reports, asks, comments}) {
 const byId = new Map(items.map(x => [x.id, x])), repById = new Map(reports.map(r => [r.id, r])), askById = new Map(asks.map(a => [a.id, a]));
 const seatName = k => (cSeats().find(s => s.key === k) || SEATS.find(s => s.key === k) || {}).name || '';
 // 기록에 보일 앞뒤 글: 주소 자리는 '(링크)'로 줄이고 앞뒤 30자 정도만.
 const snip = (text, url) => { const t = String(text || ''), i = t.indexOf(url); if (i < 0) return ''; const a = Math.max(0, i - 30), b = Math.min(t.length, i + url.length + 30); return `${a > 0 ? '…' : ''}${t.slice(a, i)}(링크)${t.slice(i + url.length, b)}${b < t.length ? '…' : ''}`.replace(/\s+/g, ' ').trim(); };
 const pool = new Map();
 const add = (url, o) => {
  const u = String(url || '').trim(); if (!isHttpUrl(u)) return;
  const k = u.replace(/\/+$/, ''); let e = pool.get(k);
  if (!e) { e = {key: k, url: u, label: '', at: '', ctx: []}; pool.set(k, e); }
  if (o.label && !e.label) e.label = o.label;
  if ((o.at || '') > e.at) e.at = o.at || '';
  if (!e.ctx.some(c => c.kind === o.kind && c.ref === o.ref)) e.ctx.push(o);
 };
 for (const x of items) {
  (x.links || []).forEach(l => add(l.url, {kind: 'task', ref: x.id, task: x, label: l.label, by: cBy(l.shared_by), at: l.shared_at || x.created_at, where: '업무 링크'}));
  (x.src_links || []).forEach(l => add(l.url, {kind: 'origin', ref: x.id, task: x, label: l.label, by: cBy(l.shared_by), at: x.src_synced_at || x.created_at, where: cOnly() ? '처음 요청 링크' : `${x.src_board || 'A'} 보드 원본`, board: x.src_board || 'A'}));
  teamUrlsIn(x.body).forEach(u => add(u, {kind: 'body', ref: x.id, task: x, by: personName(x.author_name), at: x.created_at, where: '업무 설명', snippet: snip(x.body, u)}));
 }
 for (const r of reports) {
  (r.links || []).forEach(l => add(l.url, {kind: 'report', ref: r.id, report: r, day: r.day, name: r.name, seat: r.seat, label: l.label, by: personName(l.shared_by || r.name), at: l.shared_at || r.updated_at, where: `${r.name} 업무보고 · ${teamDay(r.day)}`}));
  [['note', '오늘 업무 메모'], ['next', '내일 할 일 메모']].forEach(([f, lbl]) => teamUrlsIn(r[f]).forEach(u => add(u, {kind: 'memo', ref: r.id + ':' + f, report: r, day: r.day, name: r.name, seat: r.seat, by: r.name, at: r.updated_at, where: `${r.name} 업무보고 ${lbl} · ${teamDay(r.day)}`, memo: lbl, snippet: snip(r[f], u)})));
 }
 for (const a of asks) [['body', ''], ['answer', '답']].forEach(([f, lbl]) => teamUrlsIn(a[f]).forEach(u => add(u, {kind: 'ask', ref: a.id + ':' + f, askId: a.id, task: a.task_id ? byId.get(a.task_id) || null : null, by: f === 'answer' ? (a.done_by || a.to) : a.from, at: f === 'answer' ? (a.done_at || a.updated_at || a.created_at) : a.created_at, where: `확인 요청${lbl ? ' ' + lbl : ''} · ${a.title}`, title: a.title, answer: !!lbl, snippet: snip(a[f], u)})));
 for (const c of comments) {
  const t = byId.get(c.item_id), r = repById.get(c.item_id), a = askById.get(c.item_id), m = /^C-rep-([^-]+)-(\d{4}-\d{2}-\d{2})$/.exec(c.item_id || '');
  const repName = r ? r.name : m ? seatName(m[1]) || '업무보고' : '', repDay = r ? r.day : m ? m[2] : '';
  const where = t ? '업무 댓글' : repDay ? `${repName} 업무보고 댓글 · ${teamDay(repDay)}` : a ? `확인 요청 댓글 · ${a.title}` : '댓글';
  [...teamUrlsIn(c.body), ...(c.links || []).map(l => l.url)].forEach(u => add(u, {kind: 'comment', ref: c.id, task: t || (a && a.task_id ? byId.get(a.task_id) || null : null), report: r || null, day: repDay, name: repName, seat: r ? r.seat : m ? m[1] : '', ask: a ? a.title : '', askId: a ? a.id : '', by: personName(c.author_name), at: c.created_at, where, snippet: snip(c.body, u)}));
 }
 return [...pool.values()].map(e => ({...e, ctx: [...e.ctx].sort((p, q) => String(q.at || '').localeCompare(String(p.at || '')))})).sort((p, q) => q.at.localeCompare(p.at));
}
// 링크모음에서 연 화면에 그 링크가 있는 곳 표시(형광). 같은 주소 판단: 끝 / · 호스트 대소문자 · 한글 인코딩 차이는 무시(safeLink가 만든 href와 원래 글을 같은 꼴로).
const hlKey = u => { const s = String(u || '').trim(); try { return new URL(s).href.replace(/\/+$/, ''); } catch { return s.replace(/\/+$/, ''); } };
// 표시할 칸: 링크 칩 · 자세히 보기 링크 줄 · 댓글 · 메모 · 설명 · 확인 요청 내용/답. 글 속 주소면 그 주소 글자에도 형광을 칠한다.
const HL_BOX = '.link-chip, .tb-full-links li, article.update, .tb-ask-c, .tb-memo-view, .tb-memo-box, .dm-body, .tb-full-src, .tb-ask-done, .tb-ask-text';
function markLinks(root, url, fallback = '') {
 if (!root || !url) return () => {};
 const k = hlKey(url), raw = String(url).trim().replace(/\/+$/, ''), spots = new Set(), words = [];
 root.querySelectorAll('a[href]').forEach(a => { if (hlKey(a.getAttribute('href')) !== k) return; const box = a.closest(HL_BOX), inRoot = box && root.contains(box); spots.add(inRoot ? box : a); if (inRoot && !box.matches('.link-chip, .tb-full-links li')) words.push(a); });
 root.querySelectorAll('textarea').forEach(t => { if (raw && String(t.value || '').includes(raw)) spots.add(t.closest('.tb-memo-box') || t); });
 let list = [...spots].sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1));
 if (!list.length && fallback) { const f = root.querySelector(fallback); if (f) list = [f]; }
 list.forEach(el => el.setAttribute('data-hl', ''));
 words.forEach(a => a.setAttribute('data-hl-word', ''));
 if (list[0]) list[0].scrollIntoView({block: 'center', behavior: 'smooth'});
 return () => { list.forEach(el => el.removeAttribute('data-hl')); words.forEach(a => a.removeAttribute('data-hl-word')); };
}
// 화면이 그려진 뒤 표시하고, 닫히면 지운다.
function useLinkMark(ref, url, fallback = '', deps = []) {
 useEffect(() => {
  if (!url) return;
  let undo = () => {};
  const t = setTimeout(() => { undo = markLinks(ref.current, url, fallback); }, 90);
  return () => { clearTimeout(t); undo(); };
 }, [url, ...deps]);
}
const linkHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
const linkPath = u => { try { const x = new URL(u); return (x.pathname + x.search).replace(/\/$/, '') || ''; } catch { return ''; } };
// onReport(day): 업무보고 탭의 그날로 간다(없으면 업무보고 줄은 누를 수 없음).
function TeamLinks({pool, onOpen, onReport = null, onAsk = null}) {
 const [q, setQ] = useState(''), [who, setWho] = useState('all'), [view, setViewS] = useState(() => dmPref('ps.teamLinkView', ['recent', 'task'], 'recent')), [more, setMore] = useState(60), [hist, setHist] = useState({});
 const setView = v => { setViewS(v); dmKeep('ps.teamLinkView', v); };
 const names = [...new Set([...cNames(), ...pool.flatMap(e => e.ctx.map(c => c.by)).filter(Boolean)])];
 const has = (e, n) => e.ctx.some(c => c.by === n);
 const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const text = e => [e.label, e.url, ...e.ctx.map(c => `${c.where} ${c.by} ${c.task ? c.task.title : ''}`)].join(' ').toLowerCase();
 const list = pool.filter(e => (who === 'all' || has(e, who)) && words.every(w => text(e).includes(w)));
 async function copy(u) { try { await navigator.clipboard.writeText(u); toast.success('주소를 복사했어요.'); } catch { window.prompt('아래 주소를 복사해 주세요', u); } }
 // 한 줄에 보일 '어디에서': 같은 업무는 한 번만(업무 링크 · 댓글 등은 묶어서 툴팁으로), 그 밖은 위치 이름별로 한 번. 업무별 보기에서는 그 업무를 뺀다.
 // 확인 요청(내용 · 답 · 그 댓글)은 업무에 묶여 있어도 따로 한 곳으로 둔다(누르면 그 확인 요청으로).
 const placesOf = (e, inTask) => { const out = [], byTask = new Map(), seen = new Set(); for (const c of [...e.ctx].reverse()) { if (c.task && !c.askId) { if (inTask && c.task.id === inTask) continue; const g = byTask.get(c.task.id); if (g) { if (!g.wheres.includes(c.where)) g.wheres.push(c.where); } else { const g2 = {task: c.task, wheres: [c.where], kind: c.kind}; byTask.set(c.task.id, g2); out.push(g2); } } else if (!seen.has(c.where)) { seen.add(c.where); out.push({where: c.where, kind: c.kind, day: c.day || '', name: c.name || '', seat: c.seat || '', askId: c.askId || '', atask: c.task || null}); } } return out; };
 const repIcon = k => (k === 'report' || k === 'memo' ? 'NotebookPen' : k === 'ask' ? 'Check' : 'MessageCircle');
 // 누르면 그 화면(업무 상세 · 그날 업무보고 · 확인 요청)을 열고, 이 주소가 있는 곳을 형광으로 표시한다(focus.url).
 const goTo = (e, p) => p.task ? () => onOpen(p.task.id, {url: e.url}) : p.askId ? (onAsk ? () => onAsk(p.askId, {url: e.url}) : p.atask ? () => onOpen(p.atask.id, {url: e.url}) : null) : p.day && onReport ? () => onReport(p.day, {url: e.url, name: p.name, seat: p.seat}) : null;
 const placeChip = e => (p, i) => { const f = goTo(e, p), ic = p.task ? 'Layers3' : repIcon(p.kind), label = p.task ? p.task.title : p.where; return f ? html`<button type="button" key=${i} class=${'lk-ctx ' + (p.task ? 'task' : p.askId ? (onAsk ? 'ask' : 'task') : 'rep')} title=${p.task ? `${p.wheres.join(' · ')} · 업무 열기` : p.askId ? `${p.where} · ${onAsk ? '확인 요청 보기' : '관련 업무 열기'}` : `${p.where} · 업무보고 보기`} onClick=${f}>${I(ic, 12)}<span>${label}</span></button>` : html`<span key=${i} class="lk-ctx" title=${p.where}>${I(ic, 12)}<span>${label}</span></span>`; };
 // 기록: 이 주소가 어디서 · 누가 · 언제 나왔는지 처음부터 순서대로.
 const verb = c => ({task: '업무에 링크를 공유', origin: cOnly() ? '처음 요청에 있던 링크' : `${c.board || 'A'} 보드 원본에 있던 링크`, body: '업무 설명에 적음', report: '업무보고에 링크를 공유', memo: `업무보고 ${c.memo || '메모'}에 적음`, ask: c.answer ? '확인 요청 답에 적음' : '확인 요청에 적음', comment: '댓글에 남김'})[c.kind] || '공유';
 const histPlace = (c, e) => c.askId ? (onAsk ? html`<button type="button" class="lk-ctx ask" title="확인 요청 보기" onClick=${() => onAsk(c.askId, {url: e.url})}>${I('Check', 12)}<span>${c.title || c.ask}</span></button>` : c.task ? html`<button type="button" class="lk-ctx task" title="관련 업무 열기" onClick=${() => onOpen(c.task.id, {url: e.url})}>${I('Layers3', 12)}<span>${c.task.title}</span></button>` : html`<span class="lk-ctx">${I('Check', 12)}<span>${c.title || c.ask}</span></span>`) : c.task ? html`<button type="button" class="lk-ctx task" title="업무 열기" onClick=${() => onOpen(c.task.id, {url: e.url})}>${I('Layers3', 12)}<span>${c.task.title}</span></button>` : c.day ? (onReport ? html`<button type="button" class="lk-ctx rep" title="그날 업무보고 보기" onClick=${() => onReport(c.day, {url: e.url, name: c.name, seat: c.seat})}>${I('NotebookPen', 12)}<span>${c.name || ''} 업무보고 · ${teamDay(c.day)}</span></button>` : html`<span class="lk-ctx">${I('NotebookPen', 12)}<span>${c.name || ''} 업무보고 · ${teamDay(c.day)}</span></span>`) : c.title || c.ask ? html`<span class="lk-ctx">${I('Check', 12)}<span>${c.title || c.ask}</span></span>` : '';
 const histList = e => html`<ol class="lk-hist">${[...e.ctx].reverse().map((c, i) => html`<li key=${c.kind + c.ref}><span class=${cx('lk-hist-dot', i === 0 && 'first')}></span><div class="lk-hist-main"><div class="lk-hist-line"><b>${c.by || '알 수 없음'}</b><span class="lk-hist-verb">${verb(c)}</span>${histPlace(c, e)}${i === 0 ? html`<em class="lk-hist-first">처음</em>` : ''}</div>${c.snippet && html`<p class="lk-hist-snip">${c.snippet}</p>`}</div><time>${c.at ? `${teamDay(inSeoul(c.at))} ${teamClock(c.at)}` : ''}</time></li>`)}</ol>`;
 const hk = (e, inTask) => (inTask ? inTask + '|' : '') + e.key;
 const row = (e, inTask = null) => { const host = linkHost(e.url), first = e.ctx[e.ctx.length - 1] || {}, places = placesOf(e, inTask); return html`<li class="lk-row" key=${e.key}>
  <a class="lk-link" href=${safeLink(e.url)} target="_blank" rel="noreferrer" title=${e.url}><span class="lk-ico">${I('Link2', 15)}</span><span class="lk-name"><strong>${e.label || host || e.url}</strong><small>${e.label ? host : `${host}${linkPath(e.url).slice(0, 60)}`}</small></span><em class="lk-go">${I('ArrowUpRight', 14)}</em></a>
  <div class="lk-info">${places.slice(0, 2).map(placeChip(e))}${places.length > 2 ? html`<span class="lk-more" title=${places.slice(2).map(p => p.task ? p.task.title : p.where).join('\n')}>외 ${places.length - 2}곳</span>` : ''}<span class="lk-who">${[first.by, first.at ? `${teamDay(inSeoul(first.at))} ${teamClock(first.at)}` : ''].filter(Boolean).join(' · ')}</span><button type="button" class=${cx('lk-hist-btn', hist[hk(e, inTask)] && 'on', e.ctx.length > 1 && 'many')} aria-expanded=${!!hist[hk(e, inTask)]} title="어디서 · 누가 · 언제 공유했는지 기록 보기" onClick=${() => setHist(h => ({...h, [hk(e, inTask)]: !h[hk(e, inTask)]}))}>${I('History', 13)}기록 ${e.ctx.length}${I(hist[hk(e, inTask)] ? 'ChevronUp' : 'ChevronDown', 12)}</button><button type="button" class="lk-copy" title="주소 복사" aria-label="주소 복사" onClick=${() => copy(e.url)}>${I('Copy', 13)}</button></div>
  ${hist[hk(e, inTask)] && histList(e)}
 </li>`; };
 const groups = () => {
  const map = new Map(), loose = [];
  for (const e of list) { const ts = [...new Map(e.ctx.filter(c => c.task).map(c => [c.task.id, c.task])).values()]; if (!ts.length) loose.push(e); ts.forEach(t => { if (!map.has(t.id)) map.set(t.id, {t, list: []}); map.get(t.id).list.push(e); }); }
  const gs = [...map.values()].sort((a, b) => Number(a.t.status === 'done') - Number(b.t.status === 'done') || b.list[0].at.localeCompare(a.list[0].at));
  return html`${gs.map(g => html`<div class="pl-group lk-group" key=${g.t.id}><div class="pl-group-head lk-group-head"><button type="button" class="lk-task-title" onClick=${() => onOpen(g.t.id)}>${I('Layers3', 13)}${g.t.title}</button><small>${[statuses[g.t.status], teamWho(g.t.assignee), `${g.list.length}개`].join(' · ')}</small></div><ul class="lk-list">${g.list.map(e => row(e, g.t.id))}</ul></div>`)}${loose.length > 0 && html`<div class="pl-group lk-group" key="loose"><div class="pl-group-head lk-group-head"><span>업무와 묶이지 않은 링크</span><small>업무보고 · 댓글에서 공유 · ${loose.length}개</small></div><ul class="lk-list">${loose.map(e => row(e))}</ul></div>`}`;
 };
 return html`<section class="lk-view">
  <div class="tb-bar lk-bar"><div class="dv-who" role="group" aria-label="공유한 사람">${[['all', '전체', pool.length], ...names.map(n => [n, n, pool.filter(e => has(e, n)).length])].filter(([v, , c]) => v === 'all' || c > 0).map(([v, l, c]) => html`<button type="button" key=${v} class="chip" aria-pressed=${who === v} onClick=${() => setWho(v)}>${l}<span>${c}</span></button>`)}</div>
   <div class="lk-tools"><label class="lk-search">${I('Search', 14)}<input type="search" aria-label="링크 찾기" placeholder="이름 · 주소 · 업무 · 사람으로 찾기" value=${q} onInput=${e => setQ(e.target.value)} /></label><div class="tb-view" role="group" aria-label="보기 방식">${[['recent', 'List', '최신순'], ['task', 'Layers3', '업무별']].map(([v, ic, l]) => html`<button type="button" key=${v} class=${cx(view === v && 'on')} aria-pressed=${view === v} aria-label=${l} title=${l} onClick=${() => setView(v)}>${I(ic, 16)}</button>`)}</div></div></div>
  ${!pool.length ? html`<div class="pl-group"><p class="tb-none pad">아직 모인 링크가 없어요. 업무 · 업무보고 · 댓글에서 링크를 공유하면 여기에 모여요.</p></div>`
   : !list.length ? html`<div class="pl-group"><p class="tb-none pad">찾는 링크가 없어요.</p></div>`
   : view === 'task' ? groups()
   : html`<div class="pl-group lk-group"><div class="pl-group-head lk-group-head"><span>최신순</span><small>${list.length}개 · 같은 주소는 한 줄로</small></div><ul class="lk-list">${list.slice(0, more).map(e => row(e))}</ul>${list.length > more ? html`<button type="button" class="dv-more" onClick=${() => setMore(m => m + 60)}>더 보기 (${list.length - more}개)</button>` : ''}</div>`}
 </section>`;
}

/* ===== A·B 정리(이현성만, 10-16): 디자인팀 보드에서 A·B에만 있는 내 업무를 정리 ===== */
// A·B를 잘 안 열어도 그쪽 업무가 오래된 채 남지 않게: 디자인팀과 연결 안 된 이현성(혼자 · 함께) 업무 가운데 마감이 지났거나
// 2주 넘게 그대로인 것을 모아 마감 바꾸기 · 완료 · 보류 · 계속 진행(확인)을 바로 한다. 연결된 업무는 디자인팀 보드와 같이 움직이니 뺀다.
// 데이터는 플랫폼 PS_WATCH_AB_TASKS(이현성 화면만 구독). 디자이너에게는 보이지 않는다. 계속 진행은 tidy_at만 남겨 상대에게 새 소식이 가지 않는다.
const AB_STALE_DAYS = 14;
const abPartner = b => (b === 'B' ? '정규진' : '권중선');
function abTidyList(raw) {
 const t = today(), now = Date.now();
 return (raw || []).map(d => {
  const status = statuses[d.status] ? d.status : 'todo', due = DATE_RE.test(d.due || '') ? d.due : '', home = d.home === 'B' || (!d.home && d.board === 'B') ? 'B' : 'A';
  const touched = [String(d.updated_at || d.created_at || ''), String(d.tidy_at || '')].sort().pop(), idle = touched ? Math.max(0, Math.floor((now - Date.parse(touched)) / 864e5)) : 0;
  const late = !!due && due < t;
  return {id: d.id, title: String(d.title || ''), status, due, home, board: String(d.board || home), who: personName(String(d.assignee || '함께')), progress: Math.max(0, Math.min(100, Math.round(Number(d.progress) || 0))), topic: String(d.topic_label || ''), linked: !!(d.c_link && d.c_link.id), req: String(d.req || ''), late, lateDays: late ? teamDayNum(t) - teamDayNum(due) : 0, idle, stale: !late && (status === 'doing' || status === 'todo') && idle >= AB_STALE_DAYS};
 }).filter(x => x.status !== 'done' && !x.linked && x.req !== 'pending' && (x.who === ADMIN_NAME || x.who === '함께') && (x.late || x.stale))
  .sort((a, b) => Number(b.late) - Number(a.late) || (a.late ? a.due.localeCompare(b.due) : b.idle - a.idle));
}
function AbTidy({rows, db, me}) {
 const [open, setOpenS] = useState(() => dmPref('ps.abTidyOpen', ['1', '0'], '0') === '1'), [busyId, setBusyId] = useState('');
 const setOpen = v => { setOpenS(v); dmKeep('ps.abTidyOpen', v ? '1' : '0'); };
 const list = abTidyList(rows), late = list.filter(x => x.late).length;
 if (!list.length) return null;
 const boardOf = x => (x.board === 'all' ? x.home : x.board);
 async function write(x, fields, change, ok) {
  if (busyId) return; setBusyId(x.id);
  try { const now = nowIso(); await db.doc('items/' + x.id).update({...fields, updated_at: now, updated_by: me.id, updated_by_name: me.name, last_change: change}); toast.success(`${ok} (${boardOf(x)} 보드)`); }
  catch (e) { console.error('ab tidy', e); toast.error(friendlyError(e)); }
  finally { setBusyId(''); }
 }
 async function keep(x) {
  if (busyId) return; setBusyId(x.id);
  try { await db.doc('items/' + x.id).update({tidy_at: nowIso()}); toast.success(`계속 진행으로 두었어요. ${AB_STALE_DAYS}일 동안 여기서 빠져요.`); }
  catch (e) { console.error('ab tidy', e); toast.error(friendlyError(e)); }
  finally { setBusyId(''); }
 }
 // 보드에서 열기: 그 보드로 바꾸고, 보드가 열리면 이 업무를 연다(ps.openItem).
 const openIn = x => { try { localStorage.setItem('ps.openItem', JSON.stringify({id: x.id, at: Date.now()})); } catch {} if (window.PS_SWITCH_BOARD) window.PS_SWITCH_BOARD(boardOf(x)); };
 const where = x => (x.board === 'all' && x.who === ADMIN_NAME ? 'A·B 공통' : `${x.home} · ${abPartner(x.home)}`);
 const meta = x => [`${statuses[x.status]}${x.progress ? ` ${x.progress}%` : ''}`, x.late ? `마감 ${shortDate(x.due)} · ${x.lateDays}일 지남` : `${x.idle}일째 그대로`, x.who === '함께' ? `${abPartner(x.home)}과 함께` : '', x.topic].filter(Boolean).join(' · ');
 return html`<section class=${cx('ab-tidy', open && 'open')} aria-label="A·B 정리">
  <button type="button" class="ab-tidy-head" aria-expanded=${open} onClick=${() => setOpen(!open)}>${I('ListChecks', 15)}<b>A·B 정리할 업무 ${list.length}</b><small>${[late ? `마감 지남 ${late}` : '', list.length - late ? `${AB_STALE_DAYS}일 넘게 그대로 ${list.length - late}` : ''].filter(Boolean).join(' · ')}</small><span class="ab-tidy-only">이현성만 보여요</span>${I(open ? 'ChevronUp' : 'ChevronDown', 15)}</button>
  ${open && html`<${Fragment}><ul class="ab-tidy-list">${list.map(x => { const b = busyId === x.id; return html`<li key=${x.id} class=${cx('ab-tidy-row', x.late && 'late')}>
   <div class="ab-tidy-main"><span class="ab-tidy-where">${where(x)}</span><strong title=${x.title}>${x.title}</strong><small>${meta(x)}</small></div>
   <div class="ab-tidy-acts"><${TeamDuePick} x=${x} busy=${b} onPatch=${(t, f) => write(x, {due: f.due}, f.due ? `마감 ${shortDate(f.due)}` : '마감 지움', f.due ? `마감을 바꿨어요 · ${shortDate(f.due)}` : '마감을 지웠어요')} /><button type="button" class="secondary-button small" disabled=${b} onClick=${() => write(x, {status: 'done', progress: 100, done_at: nowIso()}, `상태 ${statuses[x.status]} → 완료`, '완료로 바꿨어요')}>${I('Check', 13)}완료</button>${x.status !== 'hold' && html`<button type="button" class="secondary-button small" disabled=${b} onClick=${() => write(x, {status: 'hold'}, `상태 ${statuses[x.status]} → 보류`, '보류로 바꿨어요')}>보류</button>`}${!x.late && html`<button type="button" class="secondary-button small" disabled=${b} title=${`그대로 두고 ${AB_STALE_DAYS}일 동안 여기서 빼요(상대에게 알림 없음)`} onClick=${() => keep(x)}>계속 진행</button>`}<button type="button" class="icon-button ab-tidy-open" title=${`${boardOf(x)} 보드에서 열기`} aria-label=${`${boardOf(x)} 보드에서 열기`} onClick=${() => openIn(x)}>${I('ArrowUpRight', 15)}</button></div>
  </li>`; })}</ul><p class="ab-tidy-note">A·B 보드에만 있는 이현성 업무예요. 디자인팀과 연결된 업무는 디자인팀 보드와 같이 움직여서 여기서 빠져요.</p><//>`}
 </section>`;
}

/* ===== A·B 보드 '디자인팀' 탭: C 보드를 보기 전용으로 ===== */
// 팀 현황(리스트 · 상태 탭 · 타임라인 · 사람 카드)과 오늘의 업무보고를 C 화면과 같은 틀로 보여준다. 고치는 건 C 보드에서, 댓글과 확인 · 좋아요는 여기서도 남긴다(댓글 문서 board 'C').
// 데이터는 플랫폼의 PS_WATCH_C(board == 'C' 구독)로 받는다. 권중선 · 정규진은 Firestore 규칙에서 C 읽기 · 댓글 쓰기가 허용돼야 한다(firestore.rules.example의 cReader).
// 이 보드의 SEATS는 A·B 자리라서, 담당 계산은 C 자리(PS_C_SEATS)로 따로 한다.
const cSeats = () => (Array.isArray(window.PS_C_SEATS) && window.PS_C_SEATS.length ? window.PS_C_SEATS : [{key: 'lhs', name: ADMIN_NAME}]);
const cNames = () => cSeats().map(s => s.name);
const cList = a => a === '모두' ? cNames() : a === '함께' ? cNames().filter(n => n !== ADMIN_NAME) : String(a || '').split('·').map(t => t.trim()).filter(Boolean);
const cWho = a => { const l = cList(a); return !l.length ? '미배정' : l.length === cNames().length ? '셋 다' : l.join('·'); };
const C_ST = {todo: '예정', doing: '진행 중', hold: '보류', done: '완료'};
const dmPref = (k, ok, def) => { try { const v = localStorage.getItem(k); return ok.includes(v) ? v : def; } catch { return def; } };
const dmKeep = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
let dmNavDone = 0;
function DesignMirror({data, me, db, writable, nav = null}) {
 const [sub, setSubS] = useState(() => dmPref('ps.dmSub', ['status', 'report', 'links'], 'status'));
 const [view, setViewS] = useState(() => dmPref('ps.dmView', ['list', 'timeline'], 'list'));
 const [stab, setStabS] = useState(() => dmPref('ps.dmStab', ['doing', 'tomorrow', 'todo', 'hold', 'done', 'all'], 'doing'));
 const [repDay, setRepDay] = useState(''), [focus, setFocus] = useState(null), [repFocus, setRepFocus] = useState(null);
 const setSub = v => { setSubS(v); dmKeep('ps.dmSub', v); if (v !== 'report') setRepDay(''); setRepFocus(null); }, setView = v => { setViewS(v); dmKeep('ps.dmView', v); }, setStab = v => { setStabS(v); dmKeep('ps.dmStab', v); };
 const [who, setWho] = useState('all'), [sel, setSel] = useState(null), [busy, setBusy] = useState(false), [checksOpen, setChecksOpen] = useState({}), [doneMore, setDoneMore] = useState(30);
 // 업무 현황 이현성 카드의 '디자인팀 보드' 칸에서 눌러 들어오면 그 보기 · 업무 · 날짜로(10-16).
 // 한 번 적용한 이동(nav.n)은 다시 적용하지 않는다(11-04: 다른 탭에 갔다가 디자인팀 탭을 다시 열면 같은 업무가 또 열리던 것).
 useEffect(() => { if (!nav || nav.n <= dmNavDone) return; dmNavDone = nav.n; if (nav.sub) setSub(nav.sub); if (nav.sub === 'report') setRepDay(nav.day || ''); if (nav.id) setSel(nav.id); }, [nav ? nav.n : 0]);
 const can = !!(writable && db);
 const all = data.items.filter(x => x.kind === 'task').map(normTeam);
 const open = all.filter(x => x.status !== 'done');
 useFreshTick(open);
 const head = html`<div class="section-heading dm-head"><h2>디자인팀 ${data.ready && !data.err ? html`<span class="count">${open.length}</span>` : ''}</h2><div class="heading-tools"><span class="dm-ro" title=${me.name === ADMIN_NAME ? '업무 내용 · 상태 · 일정은 디자인팀 보드에서 바꿔요' : '업무 내용 · 상태 · 일정은 디자인팀 보드에서 바꿔요. 여기서 남긴 댓글은 이현성에게만 보여요'}>${I('Eye', 13)}<span class="dm-ro-txt">보기 전용</span><span class="dm-ro-more"> · 댓글 가능</span></span><${ToggleGroup} class="view-toggle" label="디자인팀 보기" value=${sub} onChange=${setSub} items=${[{value: 'status', content: html`<${Fragment}>${I('Users', 14)}팀 현황<//>`}, {value: 'report', content: html`<${Fragment}>${I('NotebookPen', 14)}오늘의 업무보고<//>`}, {value: 'links', content: html`<${Fragment}>${I('Link2', 14)}링크모음<//>`}]} /></div></div>`;
 if (data.err) return html`<section class="dm">${head}<div class="dm-empty">${I(data.err === 'perm' ? 'Lock' : 'AlertCircle', 18)}<div><strong>${data.err === 'perm' ? '아직 디자인팀 업무를 볼 수 없어요' : '디자인팀 업무를 불러오지 못했어요'}</strong><p>${data.err === 'perm' ? 'Firebase 규칙에 이 계정의 디자인팀 보기 권한이 들어가면 바로 보여요. 이현성 님에게 요청해 주세요.' : data.err}</p></div></div></section>`;
 if (!data.ready) return html`<section class="dm">${head}<div class="loading">${I('Loader2', 20, {class: 'spin'})}디자인팀 업무를 불러오고 있어요.</div></section>`;
 const comments = data.comments.map(c => ({...normComment({id: c.id, ...c}), marks: normMarks(c.marks)})).filter(c => teamSeesComment(c, me) && repSeesComment(c, me));
 const reports = data.items.filter(x => x.team_type === 'report').map(normReport).filter(r => repCanSee(r.seat, me));
 const cmap = {}; comments.forEach(c => { cmap[c.item_id] = (cmap[c.item_id] || 0) + 1; });
 const names = cNames();
 const has = (x, v) => v === 'all' || (v === 'none' ? !cList(x.assignee).length : cList(x.assignee).includes(v));
 const t1 = offsetDate(today(), 1);
 const inTab = (x, k) => k === 'all' ? x.status !== 'done' : k === 'tomorrow' ? x.status !== 'done' && x.start_on === t1 : x.status === k;
 const pool = all; // 완료 탭에는 지난 완료도 모두(30건씩 더 보기)
 const STABS = [['doing', '진행 중'], ['tomorrow', '내일'], ['todo', '예정'], ['hold', '보류'], ['done', '완료'], ['all', '남은 일 전체']];
 const list = pool.filter(x => has(x, who) && inTab(x, stab)).sort(stab === 'done' ? (a, b) => doneAt(b).localeCompare(doneAt(a)) : teamOrder);
 const cnt = v => pool.filter(x => (view === 'timeline' ? x.status !== 'done' : inTab(x, stab)) && has(x, v)).length;
 const filters = [['all', '전체'], ['none', '미배정'], ...names.map(n => [n, n])];
 const unas = {key: 'none', label: '미배정', match: x => !cList(x.assignee).length};
 const tlGroups = who === 'all' ? [...names.map(n => ({key: n, label: n, name: n, match: x => cList(x.assignee).includes(n)})), {...unas, hideEmpty: true}] : who === 'none' ? [unas] : [{key: who, label: who, name: who, match: x => cList(x.assignee).includes(who)}];
 const run = async fn => { setBusy(true); try { await fn(); } catch (e) { console.error('design mirror', e); toast.error(friendlyError(e)); throw e; } finally { setBusy(false); } };
 const onComment = (x, body) => { const t = String(body || '').trim(); if (!t) return; return run(() => db.doc('comments/' + uuid()).set({item_id: x.id, author_id: me.id, author_name: me.name, body: t.slice(0, 3000), links: [], created_at: nowIso(), board: 'C'})); };
 const onMark = async (c, kind) => { const cur = (c.marks && c.marks[kind]) || [], next = cur.includes(me.name) ? cur.filter(n => n !== me.name) : [...cur, me.name]; try { await db.doc('comments/' + c.id).update({marks: {...(c.marks || {}), [kind]: next}}); } catch (e) { console.error('design mirror mark', e); toast.error(friendlyError(e)); } };
 const onEdit = (c, body) => { const t = String(body || '').trim(); if (!t) return; return run(() => db.doc('comments/' + c.id).update({body: t.slice(0, 3000), edited_at: nowIso()})); };
 const onDelete = c => { if (!confirm('댓글을 지울까요?')) return; return run(() => db.doc('comments/' + c.id).delete()); };
 const row = x => { const d = dDay(x.due), st = checkStat(x), ppl = cList(x.assignee); return html`<div class=${cx('tb-arow dm-row', 'st-' + x.status, !ppl.length && x.status !== 'done' && 'unassigned', x.issue && 'has-issue')} key=${x.id}>
  <span class=${cx('dday', x.status === 'done' ? 'none' : x.status === 'hold' ? 'hold' : d.cls)} title=${x.due ? `마감 ${shortDate(x.due)}` : '마감 없음'}>${x.status === 'done' ? '완료' : d.label}</span>
  <div class="tb-arow-main"><button type="button" class="tb-arow-title" onClick=${() => setSel(x.id)}><strong>${x.title}</strong><${TeamRoundTag} x=${x} />${teamFresh(x) && html`<${TeamNewTag} x=${x} />`}${teamDelayed(x) && html`<${TeamLateTag} x=${x} />`}</button><span class="tb-arow-meta"><span class=${'tb-stbadge dm-st st-' + x.status}><i></i>${C_ST[x.status]}</span>${x.src_board && !cOnly() && html`<span class="tag tb-src">${x.src_board}${x.topic_label ? ` · ${x.topic_label}` : ''}</span>`}${x.priority !== 'share' && html`<span class=${'tag priority-tag ' + x.priority}>${taskPriorities[x.priority]}</span>`}${x.issue && html`<span class=${'tag tb-issue ' + x.issue}>${TEAM_ISSUES[x.issue]}</span>`}${(t => t && html`<small>${t}</small>`)([teamByMember(x) ? `${x.author_name} 추가` : '', x.status === 'done' && doneAt(x) ? `${teamDay(inSeoul(doneAt(x)))} 완료` : '', teamStartLabel(x), x.progress ? `${x.progress}%` : '', cmap[x.id] ? `댓글 ${cmap[x.id]}` : ''].filter(Boolean).join(' · '))}${st.total > 0 && html`<button type="button" class=${cx('tb-check-chip', checksOpen[x.id] && 'on')} aria-expanded=${!!checksOpen[x.id]} onClick=${() => setChecksOpen(o => ({...o, [x.id]: !o[x.id]}))}>${I('ListChecks', 12)}세부 ${st.done}/${st.total}${I(checksOpen[x.id] ? 'ChevronUp' : 'ChevronDown', 12)}</button>`}<${TeamMeetChip} x=${x} editable=${false} /></span></div>
  <div class="dm-who">${ppl.length ? ppl.map(n => html`<span class="dm-person" key=${n}><${Av} name=${n} mini=${true} />${n}</span>`) : html`<span class="dm-none">미배정</span>`}</div>
  ${checksOpen[x.id] && st.total > 0 && html`<div class="tb-arow-checks"><${Checklist} item=${x} editable=${false} busy=${false} onAct=${() => {}} compact=${true} /></div>`}
 </div>`; };
 const mini = (x, self) => { const d = dDay(x.due), co = cList(x.assignee).filter(n => n !== self); return html`<button type="button" key=${x.id} class=${cx('tb-mini', x.status === 'doing' && 'doing', x.issue && 'has-issue', teamDelayed(x) && 'late', x.status === 'hold' && 'hold')} title=${teamLate(x) ? `마감 ${shortDate(x.due)} 지남${x.status === 'hold' ? ' · 보류' : ''}` : undefined} onClick=${() => setSel(x.id)}><span class=${cx('dday', x.status === 'hold' ? 'hold' : d.cls)}>${d.label}</span><span class="tb-mini-main"><strong><span class="tb-mini-t">${x.title}</span><${TeamRoundTag} x=${x} />${teamDelayed(x) && html`<${TeamLateTag} x=${x} />`}${co.length > 0 && html`<span class="tb-co" title=${`함께: ${co.join(', ')}`}>${I('Users', 12)}${co.map(n => html`<i key=${n}>${n.slice(0, 1)}</i>`)}</span>`}</strong><small>${[teamStartLabel(x) || C_ST[x.status], x.checklist.length ? `세부 ${checkStat(x).done}/${x.checklist.length}` : '', cmap[x.id] ? `댓글 ${cmap[x.id]}` : ''].filter(Boolean).join(' · ')}</small></span>${x.issue && html`<span class=${'tb-issue ' + x.issue}>${I('AlertCircle', 12)}${TEAM_ISSUES[x.issue]}</span>`}<span class="tb-prog"><i><b style=${`width:${x.progress || 0}%`}></b></i><em>${x.progress || 0}%</em></span></button>`; };
 const people = names.map(n => ({name: n, list: open.filter(x => cList(x.assignee).includes(n))}));
 const selItem = sel && all.find(t => t.id === sel);
 const issues = open.filter(x => x.issue);
 return html`<section class="dm">
  ${head}
  ${sub === 'links' ? html`<${TeamLinks} pool=${teamLinkPool({items: all, reports, asks: data.items.filter(x => x.team_type === 'ask').map(normAsk), comments})} onOpen=${(id, f) => { setFocus(f ? {...f, id} : null); setSel(id); }} onReport=${(d, f) => { setSubS('report'); dmKeep('ps.dmSub', 'report'); setRepDay(d || ''); setRepFocus(f ? {...f, day: d || ''} : null); }} />` : sub === 'report' ? html`<${TeamReport} key=${'rep-' + (repDay || 'today')} initialDay=${repDay} focus=${repFocus} reports=${reports} tasks=${all} comments=${comments} me=${me} busy=${busy} seats=${cSeats()} viewOnly=${true} onComment=${can ? onComment : null} onMark=${can ? onMark : null} onEditComment=${can ? onEdit : null} onDeleteComment=${can ? onDelete : null} onOpenTask=${setSel} />` : html`<${Fragment}>
  ${issues.length > 0 && html`<div class="tb-alert">${I('AlertCircle', 16)}<strong>특이사항 ${issues.length}</strong><span>${issues[0].title} · ${TEAM_ISSUES[issues[0].issue]}${issues[0].issue_note ? ` · ${issues[0].issue_note}` : ''}</span><button type="button" class="text-button" onClick=${() => setSel(issues[0].id)}>열기${I('ChevronRight', 13)}</button></div>`}
  <div class=${cx('tb-split', view === 'timeline' && 'tl-on')}>
   <section class="tb-assign">
    <div class="tb-assign-head"><div><strong>업무 리스트</strong></div><div class="tb-head-right"><div class="tb-view" role="group" aria-label="보기 방식">${[['list', 'List', '리스트'], ['timeline', 'ChartGantt', '타임라인']].map(([v, ic, l]) => html`<button type="button" key=${v} class=${cx(view === v && 'on')} aria-pressed=${view === v} aria-label=${l} title=${l} onClick=${() => setView(v)}>${I(ic, 16)}</button>`)}</div></div></div>
    <div class="tb-assign-tools"><div class="dv-who" role="group" aria-label="담당 필터">${filters.map(([v, l]) => html`<button type="button" key=${v} class="chip" aria-pressed=${who === v} onClick=${() => setWho(v)}>${l}<span>${cnt(v)}</span></button>`)}</div></div>
    ${view === 'timeline' ? html`<${Timeline} items=${all} groups=${tlGroups} coText=${x => cList(x.assignee).length > 1 ? `함께: ${cWho(x.assignee)}` : ''} whoText=${x => cWho(x.assignee)} onOpen=${setSel} onPatch=${null} busy=${false} />` : html`<${Fragment}><div class="tb-stabs" role="tablist" aria-label="상태별 보기">${STABS.map(([k, l]) => html`<button type="button" role="tab" key=${k} class=${cx('tb-stab', 'st-' + k, stab === k && 'on')} aria-selected=${stab === k} title=${k === 'tomorrow' ? `착수 예정일이 내일(${shortDate(t1)})인 업무` : undefined} onClick=${() => setStab(k)}><i></i>${l}<b>${pool.filter(x => has(x, who) && inTab(x, k)).length}</b></button>`)}</div><div class="tb-assign-list">${list.length ? html`${(stab === 'done' ? list.slice(0, doneMore) : list).map(row)}${stab === 'done' && list.length > doneMore ? html`<button type="button" class="dv-more tb-done-more" onClick=${() => setDoneMore(m => m + 30)}>이전 완료 더 보기 (${list.length - doneMore}건)</button>` : ''}` : html`<p class="tb-none pad">${stab === 'tomorrow' ? `내일(${shortDate(t1)}) 착수할 업무가 없어요.` : all.length ? `${(STABS.find(t => t[0] === stab) || [])[1] || ''} 업무가 없어요.` : '디자인팀 보드에 아직 업무가 없어요.'}</p>`}</div><//>`}
   </section>
   <div class="tb-people">${people.map(p => { const doing = p.list.filter(x => x.status === 'doing').sort(teamOrder), wait = p.list.filter(x => x.status !== 'doing').sort(teamOrder), late = p.list.filter(teamDelayed).length, avg = p.list.length ? Math.round(p.list.reduce((a, x) => a + (x.progress || 0), 0) / p.list.length) : 0; return html`<article class="tb-person" key=${p.name}>
    <div class="tb-person-head"><${Av} name=${p.name} /><div><strong>${p.name}<${RoleTag} name=${p.name} /></strong><small>진행 ${doing.length} · 대기 ${wait.length}${late ? html` · <b class="late">지연 ${late}</b>` : ''} · 평균 ${avg}%</small></div><button type="button" class="text-button" onClick=${() => { setWho(p.name); setView('list'); if (stab === 'done') setStab('all'); }}>목록${I('ChevronRight', 13)}</button></div>
    <div class="tb-sub"><span>지금 하는 일</span></div>${doing.length ? doing.map(x => mini(x, p.name)) : html`<p class="tb-none">진행 중인 업무가 없어요.</p>`}
    ${wait.length > 0 && html`<${Fragment}><div class="tb-sub"><span>대기 · 보류</span></div>${wait.slice(0, 6).map(x => mini(x, p.name))}${wait.length > 6 && html`<button type="button" class="tb-more" onClick=${() => { setWho(p.name); setView('list'); setStab('all'); }}>외 ${wait.length - 6}건 더 보기</button>`}<//>`}
   </article>`; })}</div>
  </div><//>`}
  ${selItem && html`<${MirrorDetail} key=${selItem.id} focus=${focus && focus.id === selItem.id ? focus : null} x=${selItem} comments=${comments.filter(c => c.item_id === selItem.id).sort((a, b) => a.created_at.localeCompare(b.created_at))} me=${me} busy=${busy} writable=${can} onClose=${() => { setSel(null); setFocus(null); }} onComment=${onComment} onMark=${onMark} onEdit=${onEdit} onDelete=${onDelete} />`}
 </section>`;
}
function MirrorDetail({focus = null, x, comments, me, busy, writable, onClose, onComment, onMark, onEdit, onDelete}) {
 const [text, setText] = useState(''), [editing, setEditing] = useState(null), [editText, setEditText] = useState('');
 const start = teamStartOf(x), d = dDay(x.due);
 const bodyRef = useRef(null);
 useLinkMark(bodyRef, focus && focus.url, '');
 async function send(e) { e.preventDefault(); if (!text.trim()) return; try { await onComment(x, text); setText(''); } catch {} }
 const header = html`<div class="sheet-head tb-detail-head"><span class=${'tag ' + x.status}>${statuses[x.status]}</span><span class="tag dm-ro-tag">${I('Eye', 12)}디자인팀 보드 · 보기 전용</span>${x.src_board && !cOnly() && html`<span class="tag tb-src">${I('Link2', 12)}${x.src_board} 보드에서 ${x.history.length && /보냄|연결/.test(x.history[0].text) ? '연결' : '불러옴'}${x.topic_label ? ` · ${x.topic_label}` : ''}</span>`}</div>`;
 const field = (label, value) => html`<div><span>${label}</span><div class="dm-val">${value}</div></div>`;
 return html`<${Sheet} class="tb-detail dm-detail" onClose=${onClose} header=${header}>
  <div class="tb-detail-body" ref=${bodyRef}>
   <h2 class="dm-title">${x.title}</h2>
   ${x.body ? html`<div class="dm-body"><${TeamText} text=${x.body} /></div>` : ''}
   <div class="tb-fields dm-fields">
    ${field('담당', html`<span class="dm-who">${cList(x.assignee).length ? cList(x.assignee).map(n => html`<span class="dm-person" key=${n}><${Av} name=${n} mini=${true} />${n}</span>`) : html`<span class="dm-none">미배정</span>`}</span>`)}
    ${field('상태', html`<span class=${'tb-stbadge dm-st st-' + x.status}><i></i>${C_ST[x.status]}</span>`)}
    ${field('마감', x.due ? html`${shortDate(x.due)} <b class=${cx('dday', x.status === 'hold' ? 'hold' : d.cls)}>${d.label}</b>` : '없음')}
    ${field(x.status === 'todo' ? '착수 예정' : '시작일', x.status === 'todo' ? (x.start_on ? `${shortDate(x.start_on)} · ${teamStartLabel(x)}` : '미정') : start ? shortDate(start) : '없음')}
    ${field('차수', roundNow(x) > 1 ? html`<${TeamRoundPanel} x=${x} editable=${false} />` : '1차')}
    ${field('실제 미팅일', (x.meetings || []).length ? html`<${TeamMeetPanel} x=${x} editable=${false} inline=${true} />` : '없음')}
    ${field('중요도', x.priority === 'share' ? taskPriorities.share : html`<span class=${'tag priority-tag ' + x.priority}>${taskPriorities[x.priority]}</span>`)}
    ${field('진행률', html`<span class="dm-prog"><i><b style=${`width:${x.progress || 0}%`}></b></i><em>${x.progress || 0}%</em></span>`)}
   </div>
   ${x.issue && html`<div class=${'dm-issue ' + x.issue}>${I('AlertCircle', 14)}<strong>${TEAM_ISSUES[x.issue]}</strong>${x.issue_note ? html`<span>${x.issue_note}</span>` : ''}${x.issue_by ? html`<small>${x.issue_by}${x.issue_at ? ` · ${teamDay(inSeoul(x.issue_at))} ${teamClock(x.issue_at)}` : ''}</small>` : ''}</div>`}
   ${(l => l.length > 0 && html`<section class="dm-sec"><h3>${I('NotebookPen', 15)}처음 요청 항목 <span>${l.length}</span></h3><ul class="dm-list">${l.map(c => html`<li key=${c.id}><span>${c.text}</span></li>`)}</ul></section>`)(specLeftOf(x))}
   ${x.checklist.length > 0 && html`<${Checklist} item=${x} editable=${false} busy=${false} onAct=${() => {}} />`}
   ${x.links.length > 0 && html`<section class="tb-links"><h3>${I('Link2', 15)}링크 <span>${x.links.length}</span></h3><${LinkChips} links=${x.links} editable=${false} /></section>`}
   <section class="tb-comments"><h3>${I('MessageCircle', 15)}댓글 · 보고 <span>${comments.length}</span></h3>
    ${comments.map(c => html`<article class="update" key=${c.id}><${Av} name=${personName(c.author_name)} mini /><div><div class="update-meta"><strong>${personName(c.author_name)}</strong><small>${teamDay(inSeoul(c.created_at))} ${teamClock(c.created_at)}${c.edited_at ? ' · 수정됨' : ''}</small>${!cPerson(c.author_name) ? abNote() : ''}${writable && c.author_id === me.id && editing !== c.id && html`<span class="tb-c-tools"><button type="button" class="text-button" onClick=${() => { setEditing(c.id); setEditText(c.body); }}>수정</button><button type="button" class="text-button" onClick=${() => onDelete(c)}>삭제</button></span>`}</div>${editing === c.id ? html`<form class="tb-c-edit" onSubmit=${async e => { e.preventDefault(); try { await onEdit(c, editText); setEditing(null); } catch {} }}><textarea rows="2" value=${editText} onInput=${e => setEditText(e.target.value)}></textarea><div><button type="button" class="secondary-button" onClick=${() => setEditing(null)}>취소</button><button class="primary-button" disabled=${busy || !editText.trim()}>저장</button></div></form>` : html`<${TeamText} text=${c.body} />`}<${TeamMarks} c=${c} me=${me} onMark=${writable ? onMark : null} /></div></article>`)}
    ${comments.length === 0 && html`<p class="tb-none">아직 댓글이 없어요.</p>`}
    ${writable && html`<form class="tb-c-add" onSubmit=${send}><textarea rows="2" maxLength="3000" aria-label="댓글" placeholder=${me.name === ADMIN_NAME ? '디자인팀에게 남길 말 (확인, 피드백, 질문 등)' : '이현성에게 남길 말 · 디자인팀에는 보이지 않아요'} value=${text} onInput=${e => setText(e.target.value)} onKeyDown=${e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(e); }}></textarea><button class="primary-button" disabled=${busy || !text.trim()}>${I('Send', 14)}남기기</button></form>`}
   </section>
   <${TeamHistory} x=${x} />
   <p class="tb-meta">${teamMeta(x)}</p>
  </div>
 <//>`;
}
