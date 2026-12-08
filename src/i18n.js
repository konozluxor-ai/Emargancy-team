// ── اللغات ──────────────────────────────────────────────
// كل نص في التطبيق مكتوب بالعربي في الكود، و t() بتجيب المقابل بلغة الواجهة.
// لو الترجمة ناقصة بيرجع العربي زي ما هو (مفيش نص فاضي على الشاشة).

import fr from './langs/fr.js'

export const LANGS = [
  { code: 'ar', label: 'العربية', short: 'AR', dir: 'rtl' },
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', short: 'DE', dir: 'ltr' },
  { code: 'it', label: 'Italiano', short: 'IT', dir: 'ltr' },
  { code: 'ko', label: '한국어', short: 'KO', dir: 'ltr' },
]

const LANG_KEY = 'et_lang_v1'

const LOCALITY = {
  ar: 'ar-EG-u-nu-latn',
  en: 'en-GB',
  de: 'de-DE',
  it: 'it-IT',
  ko: 'ko-KR',
}

// ['العربي', 'English', 'Deutsch', 'Italiano', '한국어']
const ROWS = [
  // ── التنقّل والواجهة العامة ──
  ['الاستدعاء', 'Alert', 'Notruf', 'Allarme', '알림'],
  ['الخريطة', 'Map', 'Karte', 'Mappa', '지도'],
  ['المهمات', 'Missions', 'Aufträge', 'Missioni', '임무'],
  ['الدردشة', 'Chat', 'Chat', 'Chat', '채팅'],
  ['المكالمات', 'Calls', 'Anrufe', 'Chiamate', '통화'],
  ['تواصل', 'Contact', 'Kontakt', 'Contatti', '연락'],
  ['الفريق', 'Team', 'Team', 'Squadra', '팀'],
  ['فريق الطوارئ', 'Emergency Team', 'Notfallteam', 'Squadra di emergenza', '비상 팀'],
  ['{n} عضو', '{n} members', '{n} Mitglieder', '{n} membri', '구성원 {n}명'],
  ['مسؤول الفريق', 'Team admin', 'Team-Admin', 'Admin squadra', '팀 관리자'],
  ['عضو', 'Member', 'Mitglied', 'Membro', '구성원'],
  ['اللغة', 'Language', 'Sprache', 'Lingua', '언어'],
  ['جاري التحميل…', 'Loading…', 'Wird geladen…', 'Caricamento…', '불러오는 중…'],
  ['إلغاء', 'Cancel', 'Abbrechen', 'Annulla', '취소'],
  ['حذف', 'Delete', 'Löschen', 'Elimina', '삭제'],
  ['إرسال', 'Send', 'Senden', 'Invia', '보내기'],
  ['نسخ', 'Copy', 'Kopieren', 'Copia', '복사'],
  ['اتنسخ', 'Copied', 'Kopiert', 'Copiato', '복사됨'],
  ['أنا', 'Me', 'Ich', 'Io', '나'],
  ['الآن', 'just now', 'gerade eben', 'adesso', '방금'],
  ['فتح', 'Open', 'Öffnen', 'Apri', '열기'],
  ['رجوع', 'Back', 'Zurück', 'Indietro', '뒤로'],

  // ── حالات العضو ──
  ['متاح', 'Available', 'Verfügbar', 'Disponibile', '대기 중'],
  ['مشغول', 'Busy', 'Beschäftigt', 'Occupato', '바쁨'],
  ['خارج الخدمة', 'Off duty', 'Außer Dienst', 'Fuori servizio', '근무 외'],

  // ── أنواع الاستغاثة ──
  ['إصابة / حالة طبية', 'Injury / medical', 'Verletzung / medizinisch', 'Infortunio / medico', '부상 · 의료'],
  ['حريق', 'Fire', 'Feuer', 'Incendio', '화재'],
  ['احتجاز / إنقاذ', 'Trap / rescue', 'Eingeschlossen / Rettung', 'Intrappolamento / soccorso', '고립 · 구조'],
  ['دعم أمني', 'Security backup', 'Sicherheitshilfe', 'Supporto sicurezza', '보안 지원'],
  ['استغاثة عامة', 'General SOS', 'Allgemeiner Notruf', 'SOS generale', '일반 구조'],
  ['إصابة', 'Injury', 'Verletzung', 'Infortunio', '부상'],
  ['إنقاذ', 'Rescue', 'Rettung', 'Soccorso', '구조'],
  ['أمني', 'Security', 'Sicherheit', 'Sicurezza', '보안'],
  ['عامة', 'General', 'Allgemein', 'Generale', '일반'],

  // ── ردود الأعضاء ──
  ['في الطريق', 'On my way', 'Unterwegs', 'In arrivo', '이동 중'],
  ['وصلت', 'Arrived', 'Angekommen', 'Arrivato', '도착'],
  ['مش قادر', "Can't make it", 'Kann nicht', 'Non posso', '갈 수 없음'],
  ['لم يرد', 'No answer', 'Keine Antwort', 'Nessuna risposta', '응답 없음'],

  // ── حالات المكالمة ──
  ['بيرن…', 'Ringing…', 'Klingelt…', 'Squilla…', '벨 울리는 중…'],
  ['تم الرد', 'Answered', 'Angenommen', 'Risposta', '응답함'],
  ['مرفوض', 'Declined', 'Abgelehnt', 'Rifiutata', '거절됨'],
  ['مكالمة فائتة', 'Missed call', 'Verpasster Anruf', 'Chiamata persa', '부재중 통화'],
  ['انتهت', 'Ended', 'Beendet', 'Terminata', '종료됨'],
  ['صادر', 'Outgoing', 'Ausgehend', 'In uscita', '발신'],
  ['وارد', 'Incoming', 'Eingehend', 'In entrata', '수신'],

  // ── حالات المهمة ──
  ['قبل التحرك', 'Before moving', 'Vor dem Aufbruch', 'Prima di partire', '출발 전'],
  ['في التحرك', 'Moving', 'Unterwegs', 'In movimento', '이동 중'],
  ['خلصها', 'Done', 'Erledigt', 'Fatto', '완료'],
  ['ملغية', 'Cancelled', 'Storniert', 'Annullata', '취소됨'],

  // ── شاشة الانضمام ──
  ['منصة تنسيق مغلقة لفريقك — استدعاء، خريطة مباشرة، ودردشة.', 'A closed coordination platform for your team — alerts, a live map and chat.', 'Eine geschlossene Plattform für dein Team — Notrufe, Live-Karte und Chat.', 'Una piattaforma chiusa per la tua squadra — allarmi, mappa live e chat.', '팀을 위한 폐쇄형 협업 플랫폼 — 알림, 실시간 지도, 채팅.'],
  ['الدخول للفريق', 'Join the team', 'Zum Team', 'Entra nella squadra', '팀 들어가기'],
  ['سجّل دخولك ببريدك الإلكتروني، وبعدها هتكتب بياناتك وكود الانضمام اللي هيوصلك من قائد الفريق.', 'Sign in with your email, then enter your details and the join code your team leader gives you.', 'Melde dich mit deiner E-Mail an, dann trage deine Daten und den Beitrittscode deines Teamleiters ein.', 'Accedi con la tua email, poi inserisci i tuoi dati e il codice che ti dà il caposquadra.', '이메일로 로그인한 뒤 정보와 팀장에게 받은 참여 코드를 입력하세요.'],
  ['تسجيل الدخول', 'Sign in', 'Anmelden', 'Accedi', '로그인'],
  ['جاري التحقق من العضوية…', 'Checking membership…', 'Mitgliedschaft wird geprüft…', 'Verifica iscrizione…', '구성원 확인 중…'],
  ['طلبك وصل للمسؤول', 'Your request reached the admin', 'Anfrage beim Admin', 'Richiesta inviata all’admin', '관리자에게 요청 전달됨'],
  ['الكود صح. باقي إن المسؤول أو المساعد يوافق على ضمك للفريق — الصفحة هتفتح لوحدها أول ما يوافق.', 'The code is right. Now the admin or assistant must approve you — this page opens by itself once they do.', 'Der Code stimmt. Jetzt muss der Admin oder Assistent dich freischalten — danach öffnet sich diese Seite von selbst.', 'Il codice è corretto. Ora l’admin o l’assistente deve approvarti — la pagina si apre da sola.', '코드가 맞습니다. 관리자나 보조 관리자가 승인하면 이 화면이 자동으로 열립니다.'],
  ['في انتظار الموافقة…', 'Waiting for approval…', 'Warte auf Freigabe…', 'In attesa di approvazione…', '승인 대기 중…'],
  ['تحقق تاني', 'Check again', 'Erneut prüfen', 'Controlla di nuovo', '다시 확인'],
  ['بياناتك', 'Your details', 'Deine Daten', 'I tuoi dati', '내 정보'],
  ['بتتسجل مرة واحدة مع حسابك — المسؤول والمساعد بيستخدموها للتواصل معاك لو محتاجينك.', 'Saved once with your account — the admin and assistant use it to reach you in an emergency.', 'Einmal mit deinem Konto gespeichert — Admin und Assistent nutzen sie, um dich im Notfall zu erreichen.', 'Salvati una volta con il tuo account — admin e assistente li usano per contattarti.', '계정에 한 번만 저장됩니다 — 관리자가 긴급 시 연락하는 데 사용합니다.'],
  ['كود الانضمام', 'Join code', 'Beitrittscode', 'Codice di accesso', '참여 코드'],
  ['اطلب الكود من قائد الفريق. بعد الكود، بيوافق عليك المسؤول أو المساعد.', 'Ask your team leader for the code. After that the admin or assistant approves you.', 'Frag deinen Teamleiter nach dem Code. Danach bestätigt dich der Admin.', 'Chiedi il codice al caposquadra. Poi l’admin ti approva.', '팀장에게 코드를 요청하세요. 이후 관리자가 승인합니다.'],
  ['دخول الفريق', 'Enter team', 'Team betreten', 'Entra', '팀 입장'],
  ['الكود لوحده مش بيفتح بيانات الفريق — لازم موافقة المسؤول. وبيناتك بتظهر لأعضاء فريقك بس.', 'The code alone does not open team data — the admin must approve you, and your details are visible to your team only.', 'Der Code allein öffnet keine Teamdaten — der Admin muss zustimmen. Deine Daten sehen nur Teammitglieder.', 'Il codice da solo non apre i dati — serve l’approvazione dell’admin. I tuoi dati li vede solo la squadra.', '코드만으로는 팀 데이터가 열리지 않습니다 — 관리자 승인이 필요합니다.'],
  ['الدخول محمي بكود الفريق. الموقع والصوت بيشتغلوا بس وإنت فاتح التطبيق.', 'Access is protected by the team code. Location and sound work only while the app is open.', 'Der Zugang ist durch den Teamcode geschützt. Standort und Ton laufen nur bei geöffneter App.', 'L’accesso è protetto dal codice squadra. Posizione e audio funzionano solo con l’app aperta.', '팀 코드로 보호됩니다. 위치와 소리는 앱이 열려 있을 때만 작동합니다.'],
  ['تعذر فتح نافذة الدخول', 'Could not open sign-in', 'Anmeldung konnte nicht geöffnet werden', 'Impossibile aprire l’accesso', '로그인 창을 열 수 없습니다'],
  ['لسه مستني موافقة المسؤول — اضغط «تحقق تاني» بعد شوية.', 'Still waiting for the admin — tap “Check again” in a moment.', 'Warte noch auf den Admin — tippe gleich auf „Erneut prüfen“.', 'Ancora in attesa dell’admin — tocca “Controlla di nuovo”.', '아직 관리자 승인 대기 중 — 잠시 후 “다시 확인”을 누르세요.'],
  ['اكتب اسمك في الفريق', 'Enter your team name', 'Gib deinen Teamnamen ein', 'Inserisci il tuo nome', '팀 이름을 입력하세요'],
  ['رقم الهاتف لازم يكون 8 أرقام على الأقل', 'Phone number needs at least 8 digits', 'Telefonnummer braucht mindestens 8 Ziffern', 'Il telefono deve avere almeno 8 cifre', '전화번호는 8자리 이상이어야 합니다'],
  ['رقم الواتساب لازم يكون 8 أرقام على الأقل', 'WhatsApp number needs at least 8 digits', 'WhatsApp-Nummer braucht mindestens 8 Ziffern', 'Il numero WhatsApp deve avere almeno 8 cifre', 'WhatsApp 번호는 8자리 이상이어야 합니다'],
  ['الكود غير صحيح. راجع قائد الفريق.', 'Wrong code. Ask your team leader.', 'Falscher Code. Frag deinen Teamleiter.', 'Codice errato. Chiedi al caposquadra.', '잘못된 코드입니다. 팀장에게 확인하세요.'],
  ['محاولات كتير — جرّب تاني بعد دقيقة', 'Too many attempts — try again in a minute', 'Zu viele Versuche — versuche es in einer Minute', 'Troppi tentativi — riprova tra un minuto', '시도가 너무 많습니다 — 1분 후 다시 시도하세요'],
  ['تعذر إرسال طلب الانضمام، جرّب تاني', 'Could not send the request, try again', 'Anfrage fehlgeschlagen, versuche es erneut', 'Invio non riuscito, riprova', '요청을 보내지 못했습니다. 다시 시도하세요'],
  ['لسه متوافقش عليك — كلّم المسؤول أو المساعد.', 'Not approved yet — contact the admin or assistant.', 'Noch nicht freigegeben — kontaktiere den Admin.', 'Non ancora approvato — contatta l’admin.', '아직 승인되지 않았습니다 — 관리자에게 연락하세요.'],

  // ── بيانات العضو ──
  ['الاسم في الفريق', 'Team name', 'Name im Team', 'Nome nella squadra', '팀 내 이름'],
  ['اسمك الكامل', 'Your full name', 'Dein voller Name', 'Il tuo nome completo', '전체 이름'],
  ['البريد الإلكتروني (بريد الحساب)', 'Email (account)', 'E-Mail (Konto)', 'Email (account)', '이메일(계정)'],
  ['غير متاح', 'Not available', 'Nicht verfügbar', 'Non disponibile', '사용할 수 없음'],
  ['تاريخ الميلاد', 'Date of birth', 'Geburtsdatum', 'Data di nascita', '생년월일'],
  ['رقم الهاتف للتواصل', 'Phone number', 'Telefonnummer', 'Numero di telefono', '전화번호'],
  ['رقم الواتساب', 'WhatsApp number', 'WhatsApp-Nummer', 'Numero WhatsApp', 'WhatsApp 번호'],
  ['نفس الهاتف', 'Same as phone', 'Wie Telefon', 'Come il telefono', '전화번호와 같음'],
  ['العنوان', 'Address', 'Adresse', 'Indirizzo', '주소'],
  ['المدينة، الشارع، أقرب علامة مميزة', 'City, street, nearest landmark', 'Stadt, Straße, nächste Orientierung', 'Città, via, punto di riferimento', '도시, 거리, 가까운 지형지물'],
  ['الرقم بيبدأ بصفر — زوّد كود الدولة (مثال: 201012345678) عشان واتساب يفتح صح.', 'Number starts with zero — add the country code (e.g. 201012345678) so WhatsApp opens.', 'Nummer beginnt mit Null — füge die Ländervorwahl hinzu (z. B. 201012345678).', 'Il numero inizia con zero — aggiungi il prefisso (es. 201012345678).', '번호가 0으로 시작합니다 — 국가 코드를 붙이세요 (예: 201012345678).'],

  // ── صفحة الاستدعاء ──
  ['اضغط الزرار الأحمر لما تحتاج الفريق فورًا.', 'Tap the red button when you need the team now.', 'Tippe den roten Knopf, wenn du das Team sofort brauchst.', 'Premi il pulsante rosso quando ti serve la squadra subito.', '팀이 즉시 필요하면 빨간 버튼을 누르세요.'],
  ['{n} نشط', '{n} active', '{n} aktiv', '{n} attivi', '진행 중 {n}건'],
  ['التنبيهات مش مفعّلة على الجهاز ده', 'Notifications are off on this device', 'Benachrichtigungen sind aus', 'Notifiche disattivate', '이 기기에서 알림이 꺼져 있습니다'],
  ['من غيرها الاستدعاء مش هيوصل غير والتطبيق مفتوح.', 'Without them the alert only arrives while the app is open.', 'Sonst kommt der Notruf nur bei geöffneter App an.', 'Senza di esse l’allarme arriva solo con l’app aperta.', '알림이 없으면 앱이 열려 있을 때만 알림이 도착합니다.'],
  ['تفعيل', 'Enable', 'Aktivieren', 'Attiva', '켜기'],
  ['استدعاء نشط', 'Active alert', 'Aktiver Notruf', 'Allarme attivo', '알림 진행 중'],
  ['استدعِ الفريق', 'Call the team', 'Team rufen', 'Chiama la squadra', '팀 호출'],
  ['الفريق مستجيب', 'Team responding', 'Team reagiert', 'Squadra in risposta', '팀 대응 중'],
  ['اضغط للإرسال', 'Tap to send', 'Zum Senden tippen', 'Tocca per inviare', '눌러서 보내기'],
  ['انتهاء', 'End', 'Ende', 'Fine', '종료'],
  ['ينهي الاستغاثة', 'Ends the alert', 'Beendet den Notruf', 'Chiude l’allarme', '알림 종료'],
  ['مفيش استدعاء', 'No active alert', 'Kein Notruf', 'Nessun allarme', '알림 없음'],
  ['إرسال استدعاء عاجل؟', 'Send an emergency alert?', 'Notruf senden?', 'Inviare un allarme?', '긴급 알림을 보낼까요?'],
  ['هيوصل لسيرينة كل الأعضاء وتنبيه على موبايلاتهم.', 'Every member gets a siren and a notification on their phone.', 'Alle Mitglieder bekommen Sirene und Benachrichtigung.', 'Tutti ricevono sirena e notifica sul telefono.', '모든 구성원의 휴대폰에 사이렌과 알림이 갑니다.'],
  ['نوع الاستغاثة', 'Alert type', 'Art des Notrufs', 'Tipo di allarme', '알림 유형'],
  ['تفاصيل الحالة (اختياري)', 'Details (optional)', 'Details (optional)', 'Dettagli (facoltativo)', '상세 내용(선택)'],
  ['أرسل الاستدعاء', 'Send the alert', 'Notruf senden', 'Invia l’allarme', '알림 보내기'],
  ['استدعاءات نشطة', 'Active alerts', 'Aktive Notrufe', 'Allarmi attivi', '진행 중 알림'],
  ['مفيش استدعاء نشط — الفريق في وضع طبيعي.', 'No active alert — the team is in normal mode.', 'Kein aktiver Notruf — alles normal.', 'Nessun allarme attivo — tutto normale.', '진행 중 알림 없음 — 팀은 정상 상태입니다.'],
  ['كلّم اللي ما ردّوش على واتساب', 'Message non-responders on WhatsApp', 'Nicht-Antworter per WhatsApp anschreiben', 'Scrivi su WhatsApp a chi non risponde', '응답 없는 사람에게 WhatsApp 보내기'],
  ['سجل الاستدعاءات', 'Alert history', 'Notrufverlauf', 'Storico allarmi', '알림 기록'],
  ['مسح السجل', 'Clear history', 'Verlauf löschen', 'Cancella storico', '기록 지우기'],
  ['لا يوجد سجل بعد.', 'No history yet.', 'Noch kein Verlauf.', 'Nessuno storico.', '기록이 없습니다.'],
  ['مغلق', 'Closed', 'Geschlossen', 'Chiuso', '종료됨'],
  ['أُغلق', 'Closed', 'Beendet', 'Chiuso', '종료'],
  ['مؤرشف', 'Archived', 'Archiviert', 'Archiviato', '보관됨'],
  ['حذف من السجل', 'Delete from history', 'Aus Verlauf löschen', 'Elimina dallo storico', '기록에서 삭제'],
  ['حذف الاستدعاء من السجل', 'Delete alert from history', 'Notruf aus Verlauf löschen', 'Elimina allarme dallo storico', '기록에서 알림 삭제'],
  ['إنهاء الاستدعاء', 'End the alert', 'Notruf beenden', 'Chiudi l’allarme', '알림 종료'],
  ['إنهاء الاستدعاء؟ هيقف عند كل الأعضاء.', 'End the alert? It stops for everyone.', 'Notruf beenden? Er stoppt für alle.', 'Chiudere l’allarme? Si ferma per tutti.', '알림을 종료할까요? 모든 구성원에게서 멈춥니다.'],
  ['تعذر إنهاء الاستدعاء', 'Could not end the alert', 'Notruf konnte nicht beendet werden', 'Impossibile chiudere l’allarme', '알림을 종료하지 못했습니다'],
  ['حذف الاستدعاء من السجل؟ مش هيظهر تاني عند أي عضو.', 'Delete this alert from history? It disappears for everyone.', 'Notruf aus dem Verlauf löschen? Für alle weg.', 'Eliminare dallo storico? Sparisce per tutti.', '기록에서 삭제할까요? 모든 구성원에게서 사라집니다.'],
  ['تم حذف الاستدعاء من السجل', 'Alert deleted from history', 'Notruf gelöscht', 'Allarme eliminato', '기록에서 삭제됨'],
  ['الاستدعاء مش موجود أصلاً', 'The alert is already gone', 'Notruf existiert nicht mehr', 'L’allarme non esiste più', '이미 없는 알림입니다'],
  ['تعذر الحذف — مسموح للمسؤول والمساعد وصاحب الاستدعاء بس', 'Could not delete — only admin, assistant or the caller', 'Löschen nicht erlaubt — nur Admin, Assistent oder Auslöser', 'Eliminazione non consentita — solo admin, assistente o chi ha lanciato', '삭제할 수 없습니다 — 관리자, 보조 관리자, 발신자만 가능'],
  ['مسح السجل كله؟ {n} استدعاء هيتم حذفهم.', 'Clear the whole history? {n} alerts will be deleted.', 'Ganzen Verlauf löschen? {n} Notrufe werden gelöscht.', 'Cancellare tutto lo storico? {n} allarmi verranno eliminati.', '전체 기록을 지울까요? 알림 {n}건이 삭제됩니다.'],
  ['تم حذف {done} و{failed} فشل حذفهم', 'Deleted {done}, {failed} failed', '{done} gelöscht, {failed} fehlgeschlagen', 'Eliminati {done}, {failed} non riusciti', '{done}건 삭제, {failed}건 실패'],
  ['تم مسح {n} استدعاء من السجل', 'Cleared {n} alerts from history', '{n} Notrufe gelöscht', '{n} allarmi eliminati', '기록에서 {n}건 삭제'],
  ['تم تسجيل استجابتك', 'Your response is saved', 'Antwort gespeichert', 'Risposta salvata', '응답이 저장되었습니다'],
  ['تعذر تسجيل الاستجابة', 'Could not save the response', 'Antwort konnte nicht gespeichert werden', 'Impossibile salvare la risposta', '응답을 저장하지 못했습니다'],
  ['تم إرسال الاستدعاء لكل الفريق', 'Alert sent to the whole team', 'Notruf an das ganze Team gesendet', 'Allarme inviato a tutta la squadra', '전체 팀에 알림을 보냈습니다'],
  ['مفيش شبكة — الاستدعاء محفوظ على جهازك وهيتبعت أول ما النت يرجع', 'No network — the alert is saved and sends when you are back online', 'Kein Netz — Notruf gespeichert und wird gesendet, sobald du online bist', 'Nessuna rete — allarme salvato, partirà appena torni online', '네트워크 없음 — 알림이 저장되었고 연결되면 전송됩니다'],
  ['تعذر إرسال الاستدعاء — تأكد من الاتصال وجرّب تاني', 'Could not send the alert — check your connection and retry', 'Notruf fehlgeschlagen — Verbindung prüfen und erneut versuchen', 'Invio non riuscito — controlla la connessione', '알림을 보내지 못했습니다 — 연결을 확인하고 다시 시도하세요'],
  ['التنبيهات اتفعّلت على الجهاز ده', 'Notifications are on for this device', 'Benachrichtigungen aktiviert', 'Notifiche attive', '이 기기에서 알림이 켜졌습니다'],
  ['الإذن اتقبل بس التسجيل مكملش — جرّب تاني', 'Permission granted but registration failed — try again', 'Erlaubnis erteilt, Registrierung fehlgeschlagen — erneut versuchen', 'Permesso concesso ma registrazione fallita — riprova', '권한은 허용됐지만 등록에 실패했습니다 — 다시 시도하세요'],
  ['الإذن مرفوض — فعّل الإشعارات من إعدادات المتصفح', 'Permission denied — enable notifications in browser settings', 'Erlaubnis verweigert — Benachrichtigungen in den Browser-Einstellungen aktivieren', 'Permesso negato — attiva le notifiche nelle impostazioni', '권한 거부됨 — 브라우저 설정에서 알림을 켜세요'],
  ['تعذر تفعيل التنبيهات', 'Could not enable notifications', 'Benachrichtigungen konnten nicht aktiviert werden', 'Impossibile attivare le notifiche', '알림을 켜지 못했습니다'],
  ['تنبيه في الخلفية والتطبيق مقفول', 'Background alerts while the app is closed', 'Hintergrund-Notrufe bei geschlossener App', 'Allarmi in background ad app chiusa', '앱이 꺼져 있어도 백그라운드 알림'],
  ['التنبيه بيوصل كإشعار على الموبايل حتى لو التطبيق مقفول — لازم التطبيق يكون متثبّت على الشاشة. لو الموبايل نفسه مقفول (مطفي) مفيش أي تطبيق يقدر يرن.', 'The alert arrives as a phone notification even with the app closed — install the app to your home screen. If the phone itself is powered off, no app can ring.', 'Der Notruf kommt als Benachrichtigung, auch bei geschlossener App — App zum Startbildschirm hinzufügen. Ist das Telefon aus, kann keine App klingeln.', 'L’allarme arriva come notifica anche ad app chiusa — installa l’app nella schermata home. Se il telefono è spento, nessuna app può suonare.', '앱이 꺼져 있어도 휴대폰 알림으로 도착합니다 — 홈 화면에 앱을 설치하세요. 휴대폰 전원이 꺼져 있으면 어떤 앱도 울릴 수 없습니다.'],
  ['تثبيت التطبيق', 'Install the app', 'App installieren', 'Installa l’app', '앱 설치'],
  ['الموقع المباشر بيبعت بس والتطبيق مفتوح — مفيش تتبع في الخلفية بعد إغلاقه.', 'Live location is sent only while the app is open — no tracking after it closes.', 'Der Live-Standort wird nur bei geöffneter App gesendet.', 'La posizione live viene inviata solo con l’app aperta.', '실시간 위치는 앱이 열려 있을 때만 전송됩니다.'],
  ['العداد:', 'Timer:', 'Timer:', 'Timer:', '타이머:'],
  ['ردّ {a} من {b} · وصل {c}', '{a} of {b} answered · {c} arrived', '{a} von {b} haben geantwortet · {c} angekommen', '{a} di {b} hanno risposto · {c} arrivati', '{b}명 중 {a}명 응답 · {c}명 도착'],
  ['{n} لسه ما ردّوش', '{n} not answered', '{n} ohne Antwort', '{n} senza risposta', '{n}명 미응답'],
  ['{n} في الطريق', '{n} on the way', '{n} unterwegs', '{n} in arrivo', '{n}명 이동 중'],
  ['{n} وصلوا', '{n} arrived', '{n} angekommen', '{n} arrivati', '{n}명 도착'],
  ['آخر وصول متوقع بعد {d}', 'Last arrival in {d}', 'Letzte Ankunft in {d}', 'Ultimo arrivo tra {d}', '마지막 도착까지 {d}'],
  ['الوصول قريب جدًا', 'Arrival is very soon', 'Ankunft steht kurz bevor', 'Arrivo imminente', '곧 도착'],
  ['ردّ بعد {d}', 'Answered after {d}', 'Antwort nach {d}', 'Risposta dopo {d}', '{d} 후 응답'],
  ['متبقي {d}', '{d} left', 'noch {d}', '{d} rimasti', '{d} 남음'],
  ['بدون موقع', 'No location', 'Kein Standort', 'Nessuna posizione', '위치 없음'],
  ['لسه مفيش أعضاء في القايمة.', 'No members in the list yet.', 'Noch keine Mitglieder.', 'Ancora nessun membro.', '아직 구성원이 없습니다.'],
  ['الوقت المتوقع محسوب من المسافة بين موقع العضو وموقع الاستغاثة بسرعة تقديرية {v} كم/س.', 'ETA is estimated from the distance between the member and the alert, at about {v} km/h.', 'Die Schätzung basiert auf der Entfernung mit ca. {v} km/h.', 'La stima usa la distanza a circa {v} km/h.', '예상 시간은 거리와 시속 {v}km 기준입니다.'],

  // ── المهمات ──
  ['سجل المهمات قبل التحرك · {p} مستنية التحرك · {m} في التحرك', 'Missions before departure · {p} waiting · {m} moving', 'Aufträge vor dem Aufbruch · {p} wartend · {m} unterwegs', 'Missioni prima di partire · {p} in attesa · {m} in movimento', '출발 전 임무 · 대기 {p} · 이동 {m}'],
  ['مهمة جديدة', 'New mission', 'Neuer Auftrag', 'Nuova missione', '새 임무'],
  ['مهمة جديدة — تتسجل قبل التحرك', 'New mission — logged before departure', 'Neuer Auftrag — vor dem Aufbruch erfasst', 'Nuova missione — prima di partire', '새 임무 — 출발 전 등록'],
  ['اختار العضو من رقم عضويته، واكتب المهمة. العضو بعدها بيعلّم إنه بدأ التحرك.', 'Pick the member by their member number and write the mission. They then mark when they move.', 'Mitglied per Nummer wählen und Auftrag schreiben. Danach markiert das Mitglied den Aufbruch.', 'Scegli il membro dal numero e scrivi la missione. Poi segna la partenza.', '구성원 번호로 선택하고 임무를 작성하세요. 이후 구성원이 출발을 표시합니다.'],
  ['العضو', 'Member', 'Mitglied', 'Membro', '구성원'],
  ['مفيش أعضاء في الفريق لسه.', 'No team members yet.', 'Noch keine Teammitglieder.', 'Ancora nessun membro.', '아직 팀 구성원이 없습니다.'],
  ['{n} قبل التحرك', '{n} before moving', '{n} vor dem Aufbruch', '{n} prima di partire', '{n}건 출발 전'],
  ['اسم المهمة (مثال: تمركز في ميدان التحرير)', 'Mission name (e.g. position at the square)', 'Auftragsname (z. B. Position am Platz)', 'Nome missione (es. posizione in piazza)', '임무 이름 (예: 광장 배치)'],
  ['المكان / نقطة الانطلاق', 'Place / start point', 'Ort / Startpunkt', 'Luogo / punto di partenza', '장소 · 출발 지점'],
  ['وقت الخروج المتوقع', 'Expected departure', 'Geplante Abfahrt', 'Partenza prevista', '예상 출발 시간'],
  ['ملاحظات', 'Notes', 'Notizen', 'Note', '메모'],
  ['تعليمات، عتاد، زميل معاه', 'Instructions, gear, partner', 'Anweisungen, Ausrüstung, Partner', 'Istruzioni, equipaggiamento, collega', '지시, 장비, 동행'],
  ['تسجيل المهمة', 'Log the mission', 'Auftrag erfassen', 'Registra missione', '임무 등록'],
  ['مهمة', 'Mission', 'Auftrag', 'Missione', '임무'],
  ['الخروج المتوقع {t}', 'Departure {t}', 'Abfahrt {t}', 'Partenza {t}', '출발 {t}'],
  ['سجّلها {n}', 'Logged by {n}', 'Erfasst von {n}', 'Registrata da {n}', '{n} 등록'],
  ['اتحركت {t}', 'Moved {t}', 'Aufbruch {t}', 'Partito {t}', '출발 {t}'],
  ['خلصت {t}', 'Finished {t}', 'Fertig {t}', 'Conclusa {t}', '완료 {t}'],
  ['بدأ التحرك', 'Start moving', 'Aufbruch starten', 'Inizia a muoverti', '이동 시작'],
  ['خلّص المهمة', 'Finish mission', 'Auftrag abschließen', 'Concludi missione', '임무 완료'],
  ['مفيش مهمات مستنية التحرك. لو المسؤول سجّل مهمة بتظهر هنا برقم عضوية صاحبها.', 'No missions waiting. A mission logged by the admin appears here with its member number.', 'Keine wartenden Aufträge. Erfasste Aufträge erscheinen hier mit Nummer.', 'Nessuna missione in attesa. Quelle registrate appaiono qui.', '대기 중 임무가 없습니다. 관리자가 등록하면 여기에 표시됩니다.'],
  ['مهمات خلصت أو اتلغت ({n})', 'Finished or cancelled ({n})', 'Erledigt oder storniert ({n})', 'Concluse o annullate ({n})', '완료·취소됨 ({n})'],
  ['السجل بيظهر لكل الفريق. الحذف متاح للمسؤول والمساعد بس.', 'The log is visible to the whole team. Only admin and assistant can delete.', 'Der Verlauf ist für alle sichtbar. Löschen nur für Admin und Assistent.', 'Il registro è visibile a tutti. Elimina solo admin e assistente.', '기록은 팀 전체가 볼 수 있습니다. 삭제는 관리자만 가능합니다.'],
  ['اختار العضو الأول', 'Pick the member first', 'Wähle zuerst das Mitglied', 'Scegli prima il membro', '먼저 구성원을 선택하세요'],
  ['اكتب اسم المهمة', 'Enter the mission name', 'Gib den Auftragsnamen ein', 'Inserisci il nome', '임무 이름을 입력하세요'],
  ['تم تسجيل المهمة قبل التحرك', 'Mission logged before departure', 'Auftrag vor dem Aufbruch erfasst', 'Missione registrata', '출발 전 임무가 등록되었습니다'],
  ['تعذر تسجيل المهمة — جرّب تاني', 'Could not log the mission — try again', 'Auftrag fehlgeschlagen — erneut versuchen', 'Registrazione non riuscita — riprova', '임무를 등록하지 못했습니다 — 다시 시도'],
  ['تم تسجيل بدء التحرك لـ {n}', 'Departure logged for {n}', 'Aufbruch erfasst für {n}', 'Partenza registrata per {n}', '{n} 출발이 기록되었습니다'],
  ['تم إنهاء المهمة', 'Mission finished', 'Auftrag abgeschlossen', 'Missione conclusa', '임무가 완료되었습니다'],
  ['تم إلغاء المهمة', 'Mission cancelled', 'Auftrag storniert', 'Missione annullata', '임무가 취소되었습니다'],
  ['تعذر تحديث حالة المهمة', 'Could not update the mission', 'Status konnte nicht aktualisiert werden', 'Impossibile aggiornare la missione', '임무 상태를 바꾸지 못했습니다'],
  ['حذف مهمة «{t}» بتاعة {n}؟', 'Delete mission “{t}” of {n}?', 'Auftrag „{t}“ von {n} löschen?', 'Eliminare la missione “{t}” di {n}?', '{n}의 “{t}” 임무를 삭제할까요?'],
  ['تم حذف المهمة', 'Mission deleted', 'Auftrag gelöscht', 'Missione eliminata', '임무가 삭제되었습니다'],
  ['تعذر الحذف', 'Could not delete', 'Löschen fehlgeschlagen', 'Eliminazione non riuscita', '삭제하지 못했습니다'],

  // ── الخريطة ──
  ['الخريطة المباشرة', 'Live map', 'Live-Karte', 'Mappa live', '실시간 지도'],
  ['{a} عضو بموقع مباشر · {b} في الفريق', '{a} sharing location · {b} on the team', '{a} mit Standort · {b} im Team', '{a} con posizione · {b} in squadra', '위치 공유 {a}명 · 팀 {b}명'],
  ['رجّعني لموقعي', 'Take me to my spot', 'Zurück zu meinem Standort', 'Portami alla mia posizione', '내 위치로'],
  ['بحدد موقعك…', 'Locating…', 'Ortung…', 'Localizzazione…', '위치 확인 중…'],
  ['بشارك موقعي', 'Sharing my location', 'Standort wird geteilt', 'Condivido la posizione', '위치 공유 중'],
  ['شارك موقعي', 'Share my location', 'Standort teilen', 'Condividi posizione', '위치 공유'],
  ['رقم الموقع', 'Location number', 'Standortnummer', 'Numero posizione', '위치 번호'],
  ['· تم تحديد نقطتك', '· your spot is pinned', '· Standort markiert', '· punto fissato', '· 위치 지정됨'],
  ['دقة ±{n} م', 'accuracy ±{n} m', 'Genauigkeit ±{n} m', 'precisione ±{n} m', '정확도 ±{n}m'],
  ['دقة غير معروفة', 'accuracy unknown', 'Genauigkeit unbekannt', 'precisione sconosciuta', '정확도 알 수 없음'],
  ['لازم تسمح للتطبيق بالوصول لموقعك عشان الفريق يشوفك', 'You must allow location access so the team can see you', 'Erlaube den Standortzugriff, damit das Team dich sieht', 'Consenti l’accesso alla posizione per essere visto', '팀이 볼 수 있도록 위치 접근을 허용하세요'],
  ['موقعي', 'My location', 'Mein Standort', 'La mia posizione', '내 위치'],
  ['موقعك لسه مش متاح — فعّل «شارك موقعي» الأول', 'Your location is not available yet — turn on “Share my location”', 'Standort noch nicht verfügbar — „Standort teilen“ aktivieren', 'Posizione non disponibile — attiva “Condividi posizione”', '위치를 아직 알 수 없습니다 — 먼저 “위치 공유”를 켜세요'],
  ['المتصفح منع النسخ — اكتب الرقم بإيدك', 'The browser blocked copying — write the number manually', 'Kopieren blockiert — Nummer manuell eingeben', 'Copia bloccata — scrivi il numero a mano', '복사가 차단되었습니다 — 직접 입력하세요'],
  ['من الفضاء… بنقرب على موقعك', 'From space… closing in on your spot', 'Aus dem All… Annäherung an deinen Standort', 'Dallo spazio… verso la tua posizione', '우주에서… 내 위치로 접근 중'],
  ['الغلاف الجوي · ارتفاع {n} كم', 'Atmosphere · {n} km up', 'Atmosphäre · {n} km Höhe', 'Atmosfera · {n} km', '대기권 · 고도 {n}km'],
  ['بنهبط على موقعك · {n} كم', 'Descending to your spot · {n} km', 'Sinkflug · {n} km', 'In discesa · {n} km', '하강 중 · {n}km'],
  ['لمسنا الأرض — بنحدد نقطتك', 'Touchdown — pinning your spot', 'Gelandet — Standort wird markiert', 'Atterrato — fisso il punto', '착륙 — 위치 지정 중'],
  ['مفيش مواقع ظاهرة — كل عضو يفعّل «شارك موقعي» من الخريطة.', 'No locations shown — each member turns on “Share my location”.', 'Keine Standorte — jedes Mitglied aktiviert „Standort teilen“.', 'Nessuna posizione — ogni membro attiva “Condividi posizione”.', '표시된 위치가 없습니다 — 각자 “위치 공유”를 켜야 합니다.'],
  ['موقع مباشر', 'Live location', 'Live-Standort', 'Posizione live', '실시간 위치'],
  ['مباشر', 'Live', 'Live', 'Live', '실시간'],
  ['أعضاء الفريق', 'Team members', 'Teammitglieder', 'Membri', '팀 구성원'],

  // ── الدردشة ──
  ['دردشة الفريق', 'Team chat', 'Team-Chat', 'Chat squadra', '팀 채팅'],
  ['نص وصوت — لكل أعضاء الفريق', 'Text and voice — for the whole team', 'Text und Sprache — für alle', 'Testo e voce — per tutti', '텍스트와 음성 — 팀 전체'],
  ['مباشر', 'Live', 'Live', 'Live', '실시간'],
  ['جاري تحميل الرسائل…', 'Loading messages…', 'Nachrichten werden geladen…', 'Caricamento messaggi…', '메시지 불러오는 중…'],
  ['مفيش رسائل لسه.', 'No messages yet.', 'Noch keine Nachrichten.', 'Nessun messaggio.', '메시지가 없습니다.'],
  ['ابعت أول رسالة أو تسجيل صوتي للفريق.', 'Send the first message or a voice note.', 'Sende die erste Nachricht oder Sprachnachricht.', 'Invia il primo messaggio o vocale.', '첫 메시지나 음성을 보내세요.'],
  ['دي بداية المحادثة', 'This is the start of the conversation', 'Der Anfang des Chats', 'Inizio della conversazione', '대화의 시작입니다'],
  ['تحميل رسائل أقدم', 'Load older messages', 'Ältere laden', 'Carica precedenti', '이전 메시지 불러오기'],
  ['رسالة صوتية — اضغط للتشغيل', 'Voice message — tap to play', 'Sprachnachricht — tippen zum Abspielen', 'Messaggio vocale — tocca per ascoltare', '음성 메시지 — 눌러서 재생'],
  ['جاري التسجيل…', 'Recording…', 'Aufnahme…', 'Registrazione…', '녹음 중…'],
  ['اكتب رسالة للفريق…', 'Write to the team…', 'Nachricht an das Team…', 'Scrivi alla squadra…', '팀에게 메시지…'],
  ['تسجيل صوتي', 'Voice note', 'Sprachnachricht', 'Vocale', '음성 녹음'],
  ['تعذر تحميل الرسائل الأقدم', 'Could not load older messages', 'Ältere Nachrichten nicht geladen', 'Impossibile caricare i precedenti', '이전 메시지를 불러오지 못했습니다'],
  ['تعذر إرسال الرسالة', 'Could not send the message', 'Nachricht nicht gesendet', 'Invio non riuscito', '메시지를 보내지 못했습니다'],
  ['التسجيل الصوتي مش مدعوم في المتصفح ده', 'Voice recording is not supported in this browser', 'Sprachaufnahme wird hier nicht unterstützt', 'Registrazione non supportata in questo browser', '이 브라우저는 음성 녹음을 지원하지 않습니다'],
  ['تعذر الوصول للمايك', 'Could not access the microphone', 'Kein Zugriff auf das Mikrofon', 'Microfono non accessibile', '마이크에 접근할 수 없습니다'],
  ['تعذر إرسال الرسالة الصوتية', 'Could not send the voice message', 'Sprachnachricht nicht gesendet', 'Invio vocale non riuscito', '음성 메시지를 보내지 못했습니다'],
  ['تعذر تشغيل الرسالة', 'Could not play the message', 'Nachricht konnte nicht abgespielt werden', 'Impossibile riprodurre', '메시지를 재생하지 못했습니다'],
  ['رسالة صوتية', 'Voice message', 'Sprachnachricht', 'Messaggio vocale', '음성 메시지'],

  // ── المكالمات ──
  ['المكالمات المباشرة', 'Direct calls', 'Direktanrufe', 'Chiamate dirette', '직접 통화'],
  ['اختار عضو واحد واتصل بيه — الاتصال بيرن على جهازه', 'Pick one member and call — it rings on their phone', 'Wähle ein Mitglied — es klingelt auf seinem Telefon', 'Scegli un membro — squilla sul suo telefono', '구성원을 선택하면 상대 휴대폰이 울립니다'],
  ['الاتصالات اللي وصلتك من المسؤول أو المساعد', 'Calls you received from the admin or assistant', 'Anrufe von Admin oder Assistent', 'Chiamate da admin o assistente', '관리자·보조 관리자가 보낸 통화'],
  ['مفيش مكالمة صوتية أو فيديو مباشرة في التطبيقات اللي بتشتغل في المتصفح. الاتصال هنا = تنبيه رنين فوري على جهاز العضو + شات خاص بينكم للكلام بالرسائل الصوتية والنص.', 'Browser apps cannot make live voice or video calls. A call here = an instant ringing alert on the member’s phone + a private chat for voice and text messages.', 'Browser-Apps können keine Live-Anrufe. Ein Anruf hier = sofortiger Klingelalarm + privater Chat.', 'Le app web non fanno chiamate live. Qui una chiamata = avviso sonoro immediato + chat privata.', '브라우저 앱은 실시간 통화가 불가능합니다. 여기서 통화 = 상대에게 즉시 벨 알림 + 비공개 채팅.'],
  ['اختار عضو', 'Pick a member', 'Mitglied wählen', 'Scegli un membro', '구성원 선택'],
  ['ابحث بالاسم…', 'Search by name…', 'Nach Name suchen…', 'Cerca per nome…', '이름으로 검색…'],
  ['اتصال', 'Call', 'Anrufen', 'Chiama', '통화'],
  ['مفيش عضو بالاسم ده.', 'No member with that name.', 'Kein Mitglied mit diesem Namen.', 'Nessun membro con quel nome.', '해당 이름의 구성원이 없습니다.'],
  ['مفيش أعضاء تانيين لسه — ابعت كود الانضمام للفريق.', 'No other members yet — share the join code.', 'Noch keine weiteren Mitglieder — teile den Beitrittscode.', 'Nessun altro membro — condividi il codice.', '아직 다른 구성원이 없습니다 — 참여 코드를 공유하세요.'],
  ['الاتصالات الأخيرة', 'Recent calls', 'Letzte Anrufe', 'Chiamate recenti', '최근 통화'],
  ['مفيش اتصالات لسه.', 'No calls yet.', 'Noch keine Anrufe.', 'Nessuna chiamata.', '통화 기록이 없습니다.'],
  [' اختار عضو من فوق وابدأ.', ' Pick a member above to start.', ' Wähle oben ein Mitglied.', ' Scegli un membro sopra.', ' 위에서 구성원을 선택하세요.'],
  ['لسه جديد', 'New', 'Neu', 'Nuovo', '신규'],

  // ── التواصل ──
  ['التواصل المباشر', 'Direct contact', 'Direkter Kontakt', 'Contatto diretto', '직접 연락'],
  ['لو حد مردّش على الاستدعاء، كلّمه على واتساب أو بالموبايل من هنا على طول.', 'If someone did not answer the alert, reach them on WhatsApp or by phone from here.', 'Wenn jemand nicht reagiert, erreiche ihn hier per WhatsApp oder Telefon.', 'Se qualcuno non risponde, contattalo su WhatsApp o per telefono.', '응답이 없으면 여기서 WhatsApp이나 전화로 연락하세요.'],
  ['مفيش رقم واتساب مسجّل للعضو ده', 'This member has no WhatsApp number', 'Keine WhatsApp-Nummer hinterlegt', 'Nessun numero WhatsApp', '이 구성원의 WhatsApp 번호가 없습니다'],
  ['(أنا)', '(me)', '(ich)', '(io)', '(나)'],
  ['· يبعد {d}', '· {d} away', '· {d} entfernt', '· a {d}', '· {d} 거리'],
  ['· رد: {s}', '· replied: {s}', '· Antwort: {s}', '· risposta: {s}', '· 응답: {s}'],
  ['· لم يرد', '· no answer', '· keine Antwort', '· nessuna risposta', '· 미응답'],
  ['واتساب', 'WhatsApp', 'WhatsApp', 'WhatsApp', 'WhatsApp'],
  ['مفيش رقم هاتف', 'No phone number', 'Keine Telefonnummer', 'Nessun telefono', '전화번호 없음'],
  ['مفيش رقم واتساب', 'No WhatsApp number', 'Keine WhatsApp-Nummer', 'Nessun numero WhatsApp', 'WhatsApp 번호 없음'],
  ['تاريخ الميلاد غير مسجّل', 'No birth date', 'Kein Geburtsdatum', 'Data di nascita assente', '생년월일 없음'],
  ['ناقص: {list} — لازم يتسجل عشان نقدر نوصله على واتساب.', 'Missing: {list} — needed to reach them on WhatsApp.', 'Fehlt: {list} — nötig für WhatsApp.', 'Manca: {list} — serve per WhatsApp.', '누락: {list} — WhatsApp 연락에 필요합니다.'],
  ['الرقم بصيغة محلية (بيبدأ بصفر) — واتساب ممكن ميفتحش. الصح: 201012345678.', 'Number is local (starts with zero) — WhatsApp may not open. Use 201012345678.', 'Nummer ist lokal (beginnt mit Null) — WhatsApp öffnet evtl. nicht. Richtig: 201012345678.', 'Numero locale (inizia con zero) — WhatsApp potrebbe non aprirsi. Usa 201012345678.', '현지 형식(0으로 시작) — WhatsApp이 열리지 않을 수 있습니다: 201012345678'],
  ['استغاثة نشطة · {t} · {c}', 'Active alert · {t} · {c}', 'Aktiver Notruf · {t} · {c}', 'Allarme attivo · {t} · {c}', '진행 중 알림 · {t} · {c}'],
  ['من {n} — {a}', 'From {n} — {a}', 'Von {n} — {a}', 'Da {n} — {a}', '{n} — {a}'],
  ['مفيش استغاثة نشطة دلوقتي — القايمة دي لبيانات التواصل مع كل عضو في الفريق.', 'No active alert — this is the team contact list.', 'Kein aktiver Notruf — das ist die Kontaktliste.', 'Nessun allarme attivo — questa è la lista contatti.', '진행 중 알림 없음 — 팀 연락처 목록입니다.'],
  ['لسه ما ردّوش على الاستدعاء ({n})', 'Not answered yet ({n})', 'Noch keine Antwort ({n})', 'Non hanno risposto ({n})', '아직 응답 없음 ({n})'],
  ['كل الأعضاء ردّوا على الاستدعاء.', 'Everyone answered the alert.', 'Alle haben geantwortet.', 'Tutti hanno risposto.', '모두 응답했습니다.'],
  ['كل الأعضاء ({n})', 'All members ({n})', 'Alle Mitglieder ({n})', 'Tutti i membri ({n})', '전체 구성원 ({n})'],
  ['لا يوجد أعضاء في القايمة بعد.', 'No members yet.', 'Noch keine Mitglieder.', 'Nessun membro.', '구성원이 없습니다.'],
  ['تعديل البيانات من صفحة الفريق', 'Edit details on the team page', 'Daten auf der Team-Seite bearbeiten', 'Modifica i dati nella pagina squadra', '팀 페이지에서 정보 수정'],
  ['واتساب بيفتح على جهازك بمحادثة جاهزة انت اللي بتبعتها — التطبيق مش بيبعت رسائل لوحده. الأرقام لازم تكون بالصيغة الدولية (مثال: {n}).', 'WhatsApp opens on your phone with a ready message that you send — the app never sends by itself. Numbers must be international (e.g. {n}).', 'WhatsApp öffnet mit einer fertigen Nachricht, die du sendest — die App sendet nichts selbst. Nummern international (z. B. {n}).', 'WhatsApp si apre con un messaggio pronto che invii tu — l’app non invia da sola. Numeri in formato internazionale (es. {n}).', 'WhatsApp이 작성된 메시지와 함께 열리며 전송은 직접 합니다. 번호는 국제 형식이어야 합니다 (예: {n}).'],
  ['أهلاً {n} — محتاجين نتواصل معاك بخصوص الفريق.', 'Hi {n} — we need to reach you about the team.', 'Hallo {n} — wir müssen dich zum Team erreichen.', 'Ciao {n} — dobbiamo contattarti per la squadra.', '안녕하세요 {n} — 팀 관련 연락이 필요합니다.'],
  ['استغاثة {t}', 'Alert: {t}', 'Notruf: {t}', 'Allarme: {t}', '알림: {t}'],
  ['{n} أطلق استدعاء الساعة {c}', '{n} raised the alert at {c}', '{n} hat den Notruf um {c} ausgelöst', '{n} ha lanciato l’allarme alle {c}', '{n}님이 {c}에 알림을 보냈습니다'],
  ['التفاصيل: {d}', 'Details: {d}', 'Details: {d}', 'Dettagli: {d}', '상세: {d}'],
  ['لسه مفيش رد منك — طمّنّا عليك.', 'No reply yet — let us know you are safe.', 'Noch keine Antwort — melde dich.', 'Nessuna risposta — facci sapere.', '아직 응답이 없습니다 — 안전을 알려주세요.'],
  ['افتح التطبيق: {u}', 'Open the app: {u}', 'App öffnen: {u}', 'Apri l’app: {u}', '앱 열기: {u}'],

  // ── شاشة الصفارة ──
  ['نداء استدعاء · {t}', 'Emergency call · {t}', 'Notruf · {t}', 'Chiamata di emergenza · {t}', '긴급 호출 · {t}'],
  ['عضو من الفريق', 'A team member', 'Ein Teammitglied', 'Un membro', '팀 구성원'],
  ['استدعاء عاجل', 'Emergency alert', 'Notruf', 'Allarme urgente', '긴급 알림'],
  ['تشغيل الصوت', 'Unmute', 'Ton an', 'Attiva audio', '소리 켜기'],
  ['إيقاف الصوت', 'Mute', 'Ton aus', 'Disattiva audio', '소리 끄기'],
  ['إغلاق الصفارة', 'Close the siren', 'Sirene schließen', 'Chiudi la sirena', '사이렌 닫기'],
  ['المتصفح منع الصوت — اضغط لتشغيل الصفارة', 'The browser blocked sound — tap to play the siren', 'Browser blockiert den Ton — tippen für Sirene', 'Audio bloccato — tocca per la sirena', '브라우저가 소리를 차단했습니다 — 눌러서 재생'],
  ['تشغيل الصفارة', 'Play the siren', 'Sirene abspielen', 'Riproduci la sirena', '사이렌 재생'],
  ['أنا في الطريق', 'I am on my way', 'Ich bin unterwegs', 'Sto arrivando', '지금 갑니다'],
  ['مشغول دلوقتي', 'Busy right now', 'Gerade beschäftigt', 'Occupato ora', '지금 바쁨'],
  ['أنا في الموقع', 'I am on site', 'Ich bin vor Ort', 'Sono sul posto', '현장 도착'],
  ['الآن', 'now', 'jetzt', 'ora', '방금'],

  // ── الأوقات ──
  ['قبل {n} دقيقة', '{n} min ago', 'vor {n} Min.', '{n} min fa', '{n}분 전'],
  ['قبل {n} ساعة', '{n} h ago', 'vor {n} Std.', '{n} ore fa', '{n}시간 전'],
  ['قبل {n} يوم', '{n} d ago', 'vor {n} Tgn.', '{n} giorni fa', '{n}일 전'],

  // ── مفاتيح إضافية ──
  ['نبّه الفريق تاني', 'Alert the team again', 'Team erneut alarmieren', 'Avvisa di nuovo la squadra', '팀에 다시 알림'],
  ['تم تنبيه الفريق تاني', 'The team was alerted again', 'Team erneut alarmiert', 'Squadra avvisata di nuovo', '팀에 다시 알림을 보냈습니다'],
  ['تعذر إرسال التنبيه', 'Could not send the alert', 'Alarm konnte nicht gesendet werden', 'Impossibile inviare l’avviso', '알림을 보내지 못했습니다'],
  ['من سفاري: زرار المشاركة ← «إضافة إلى الشاشة الرئيسية»', 'In Safari: Share button → “Add to Home Screen”', 'In Safari: Teilen → „Zum Home-Bildschirm“', 'In Safari: Condividi → “Aggiungi a Home”', 'Safari에서: 공유 → “홈 화면에 추가”'],
  ['افتح التطبيق من رابطه في المتصفح عشان تثبّته', 'Open the app from its link in the browser to install it', 'Öffne die App über ihren Link im Browser, um sie zu installieren', 'Apri l’app dal suo link nel browser per installarla', '브라우저에서 앱 링크를 열어 설치하세요'],
  ['تعذر فتح نافذة التثبيت', 'Could not open the install prompt', 'Installationsfenster konnte nicht geöffnet werden', 'Impossibile aprire l’installazione', '설치 창을 열 수 없습니다'],
  ['وقت الاستجابة من لحظة الاستدعاء', 'Response time since the alert', 'Antwortzeit seit dem Notruf', 'Tempo di risposta dall’allarme', '알림 이후 응답 시간'],
  ['تعذر فتح الشات الخاص — تأكد إن الطرف التاني داخل بحسابه.', 'Could not open the private chat — make sure the other person is signed in.', 'Privater Chat nicht geöffnet — die andere Person muss angemeldet sein.', 'Impossibile aprire la chat privata — l’altra persona deve aver effettuato l’accesso.', '비공개 채팅을 열 수 없습니다 — 상대가 로그인했는지 확인하세요.'],
  ['اتصال مباشر من {n}', 'Direct call from {n}', 'Direktanruf von {n}', 'Chiamata diretta da {n}', '{n}님의 직접 통화'],
  ['بيحاول يتصل بيك — افتح التطبيق للرد', 'Is calling you — open the app to answer', 'Ruft dich an — öffne die App zum Antworten', 'Ti sta chiamando — apri l’app per rispondere', '전화 중입니다 — 앱을 열어 응답하세요'],
  ['تعذر بدء الاتصال — جرّب تاني', 'Could not start the call — try again', 'Anruf konnte nicht gestartet werden', 'Impossibile avviare la chiamata', '통화를 시작하지 못했습니다'],
  ['تعذر إنهاء الاتصال', 'Could not end the call', 'Anruf konnte nicht beendet werden', 'Impossibile terminare la chiamata', '통화를 종료하지 못했습니다'],
  ['الشات الخاص مش جاهز لسه', 'The private chat is not ready yet', 'Privater Chat noch nicht bereit', 'La chat privata non è pronta', '비공개 채팅이 아직 준비되지 않았습니다'],
  ['إنهاء', 'End', 'Beenden', 'Termina', '종료'],
  ['اتصال {k} · {s} · {c}', '{k} call · {s} · {c}', '{k} Anruf · {s} · {c}', 'Chiamata {k} · {s} · {c}', '{k} 통화 · {s} · {c}'],
  ['الاتصال بيوصل كتنبيه رنين على جهازه. الكلام بينكم هنا في الشات الخاص — رسائل صوتية ونص. مفيش مكالمة صوتية مباشرة.', 'The call arrives as a ringing alert on their phone. You talk here in the private chat — voice and text. There is no live voice call.', 'Der Anruf kommt als Klingelalarm auf sein Telefon. Gesprochen wird im privaten Chat — Sprache und Text. Kein Live-Telefonat.', 'La chiamata arriva come avviso sonoro sul suo telefono. Si parla nella chat privata — voce e testo. Nessuna chiamata live.', '통화는 상대 휴대폰에 벨 알림으로 도착합니다. 대화는 비공개 채팅에서 음성과 텍스트로 합니다.'],
  ['جاري تحميل المحادثة…', 'Loading the conversation…', 'Chat wird geladen…', 'Caricamento conversazione…', '대화 불러오는 중…'],
  ['مفيش كلام بينكم لسه.', 'No messages between you yet.', 'Noch keine Nachrichten.', 'Nessun messaggio.', '아직 대화가 없습니다.'],
  ['ابعت رسالة أو اتصل بيه.', 'Send a message or call them.', 'Sende eine Nachricht oder rufe an.', 'Invia un messaggio o chiama.', '메시지를 보내거나 통화하세요.'],
  ['ده حسابك انت.', 'This is your own account.', 'Das ist dein eigenes Konto.', 'È il tuo account.', '내 계정입니다.'],
  ['العضو ده اتشال من قايمة الفريق.', 'This member was removed from the team.', 'Dieses Mitglied wurde entfernt.', 'Questo membro è stato rimosso.', '이 구성원은 팀에서 제외되었습니다.'],
  ['العضو مش موجود في الفريق.', 'This member is not on the team.', 'Dieses Mitglied ist nicht im Team.', 'Questo membro non è nella squadra.', '이 구성원은 팀에 없습니다.'],
  ['اكتب للعضو…', 'Write to the member…', 'Nachricht an das Mitglied…', 'Scrivi al membro…', '구성원에게 메시지…'],
  ['اتصال مباشر', 'Direct call', 'Direktanruf', 'Chiamata diretta', '직접 통화'],
  ['تعذر الرد على الاتصال', 'Could not answer the call', 'Anruf konnte nicht angenommen werden', 'Impossibile rispondere', '통화에 응답하지 못했습니다'],
  ['عضو من فريقك بيتصل بيك', 'A team member is calling you', 'Ein Teammitglied ruft dich an', 'Un membro ti sta chiamando', '팀 구성원이 전화 중입니다'],
  ['الرد بيفتح شات خاص بينكم للكلام بالرسائل الصوتية والنص.', 'Answering opens a private chat where you talk by voice and text.', 'Annehmen öffnet einen privaten Chat für Sprache und Text.', 'Rispondere apre una chat privata per voce e testo.', '응답하면 음성·텍스트 비공개 채팅이 열립니다.'],
  ['جاري الفتح…', 'Opening…', 'Wird geöffnet…', 'Apertura…', '여는 중…'],
  ['رد', 'Answer', 'Annehmen', 'Rispondi', '응답'],
  ['مشغول', 'Busy', 'Beschäftigt', 'Occupato', '바쁨'],
  ['الاسم', 'Name', 'Name', 'Nome', '이름'],
  ['رقم الهاتف', 'Phone number', 'Telefonnummer', 'Telefono', '전화번호'],
  ['رقم واتساب', 'WhatsApp number', 'WhatsApp-Nummer', 'Numero WhatsApp', 'WhatsApp 번호'],

  // ── طابور الإرسال ──
  ['{n} عندك لسه ما اتبعتش للسيرفر', '{n} still waiting to be sent', '{n} noch nicht gesendet', '{n} ancora da inviare', '{n}건 전송 대기'],
  ['بيتبعتوا دلوقتي…', 'Sending now…', 'Wird jetzt gesendet…', 'Invio in corso…', '지금 전송 중…'],
  ['محفوظة على جهازك — هتتبعت لوحدها أول ما الشبكة ترجع.', 'Saved on your phone — they send by themselves once the network is back.', 'Auf dem Telefon gespeichert — Versand erfolgt automatisch, sobald das Netz da ist.', 'Salvati sul telefono — partiranno da soli appena torna la rete.', '휴대폰에 저장되었고 네트워크가 돌아오면 자동 전송됩니다.'],
  ['مزامنة الآن', 'Sync now', 'Jetzt synchronisieren', 'Sincronizza ora', '지금 동기화'],
  ['عملية رفضها السيرفر', 'rejected by the server', 'vom Server abgelehnt', 'rifiutate dal server', '서버에서 거부됨'],
  ['مش هتتبعت لوحدها — راجع السبب وجرّب تاني أو شيلها.', 'They will not resend by themselves — check the reason, retry or remove.', 'Sie werden nicht automatisch erneut gesendet — Grund prüfen, erneut versuchen oder entfernen.', 'Non verranno reinviati da soli — controlla il motivo, riprova o rimuovi.', '자동으로 다시 전송되지 않습니다 — 원인을 확인하고 재시도하거나 삭제하세요.'],
  ['الكل', 'All', 'Alle', 'Tutti', '전체'],
  ['إعادة المحاولة', 'Retry', 'Erneut versuchen', 'Riprova', '재시도'],
  ['حذف من الطابور', 'Remove from queue', 'Aus Warteschlange entfernen', 'Rimuovi dalla coda', '대기열에서 삭제'],
  ['اضغط «إعادة المحاولة» لمراجعة العناصر المرفوضة.', 'Tap “Retry” to review the rejected items.', 'Tippe „Erneut versuchen“, um abgelehnte Einträge zu prüfen.', 'Tocca “Riprova” per rivedere gli elementi rifiutati.', '“재시도”를 눌러 거부된 항목을 확인하세요.'],
  ['مفيش أعضاء في الفريق', 'No team members', 'Keine Teammitglieder', 'Nessun membro', '팀 구성원 없음'],
  ['كل النصوص والأزرار بتتغير مع اللغة، واتجاه الصفحة بيتظبط لوحده.', 'Every label and button follows the language, and the page direction adjusts automatically.', 'Alle Texte und Knöpfe folgen der Sprache, die Leserichtung passt sich an.', 'Tutti i testi seguono la lingua e la direzione si adatta da sola.', '모든 텍스트와 버튼이 언어에 맞춰 바뀌고 화면 방향도 자동으로 조정됩니다.'],

  // ── التشغيل المستمر والشبكة ──
  ['تشغيل مستمر', 'Keep running', 'Weiterlaufen', 'Resta attivo', '계속 실행'],
  ['الشاشة مش هتقفل وإنت فاتح التطبيق، ولو الشبكة اتغيّرت بين الواي فاي والبيانات التطبيق بيكمّل من غير ما يقفل.', 'The screen stays on while the app is open, and if the network switches between Wi-Fi and mobile data the app carries on without closing.', 'Der Bildschirm bleibt an, solange die App offen ist, und bei einem Wechsel zwischen WLAN und Mobilfunk läuft die App ohne Schließen weiter.', 'Lo schermo resta acceso con l’app aperta e, se la rete passa da Wi-Fi a dati mobili, l’app continua senza chiudersi.', '앱이 열려 있는 동안 화면이 꺼지지 않고, Wi-Fi와 모바일 데이터가 바뀌어도 앱이 닫히지 않고 계속 작동합니다.'],
  ['مفعّل', 'On', 'An', 'Attivo', '켜짐'],
  ['متوقف', 'Off', 'Aus', 'Spento', '꺼짐'],
  ['تشغيل', 'Turn on', 'Einschalten', 'Attiva', '켜기'],
  ['إيقاف', 'Turn off', 'Ausschalten', 'Disattiva', '끄기'],
  ['الشاشة هتفضل شغالة لحد ما توقف التشغيل المستمر.', 'The screen stays on until you switch keep-running off.', 'Der Bildschirm bleibt an, bis du „Weiterlaufen“ ausschaltest.', 'Lo schermo resta acceso finché non disattivi la modalità.', '계속 실행을 끌 때까지 화면이 켜져 있습니다.'],
  ['منع إطفاء الشاشة مش مدعوم في المتصفح ده — سيب التطبيق مفتوح والشاحن موصول.', 'Keeping the screen on is not supported in this browser — leave the app open and keep it charging.', 'Bildschirm-an wird in diesem Browser nicht unterstützt — lass die App offen und am Ladegerät.', 'Tenere lo schermo acceso non è supportato in questo browser — lascia l’app aperta e in carica.', '이 브라우저에서는 화면 켜짐 유지를 지원하지 않습니다 — 앱을 열어 두고 충전하세요.'],
  ['الخلفية: النظام بيسمح بالتنبيهات بس. تشغيل دائم بعد إغلاق التطبيق مش مسموح لأي تطبيق ويب، والموبايل المطفي مفيش حاجة بتشتغل عليه.', 'Background: the system allows notifications only. Continuous running after the app is closed is not allowed for any web app, and nothing runs on a phone that is switched off.', 'Hintergrund: das System erlaubt nur Benachrichtigungen. Dauerbetrieb nach dem Schließen der App ist für keine Web-App erlaubt, und auf einem ausgeschalteten Handy läuft nichts.', 'In background: il sistema consente solo le notifiche. Nessuna app web può restare attiva dopo la chiusura, e su un telefono spento non gira nulla.', '백그라운드: 시스템은 알림만 허용합니다. 웹 앱은 종료 후 계속 실행할 수 없고, 전원이 꺼진 휴대폰에서는 아무것도 작동하지 않습니다.'],
  ['الشبكة اتغيّرت — بنعيد الاتصال…', 'Network changed — reconnecting…', 'Netz gewechselt — verbinde neu…', 'Rete cambiata — riconnessione…', '네트워크 변경 — 다시 연결 중…'],
  ['مفيش شبكة — التطبيق مستني، وكل حاجة بتتحفظ وتتبعت لوحدها لما ترجع.', 'No network — the app waits, saves everything and sends it by itself when the network returns.', 'Kein Netz — die App wartet, speichert alles und sendet es von selbst, sobald das Netz zurück ist.', 'Nessuna rete — l’app aspetta, salva tutto e invia da sola quando la rete torna.', '네트워크 없음 — 앱이 기다리며 모두 저장해 두고 네트워크가 돌아오면 자동으로 전송합니다.'],
  ['رجعت الشبكة — التطبيق كمّل من غير ما يقفل.', 'Network is back — the app carried on without closing.', 'Netz wieder da — die App lief ohne Schließen weiter.', 'Rete tornata — l’app ha continuato senza chiudersi.', '네트워크 복구 — 앱이 닫히지 않고 계속 작동합니다.'],

  // ── الاستدعاء من الدردشة ──
  ['استدعاء عاجل من مسؤول الفريق', 'Emergency call from the team admin', 'Notruf vom Team-Admin', 'Allarme urgente dall’admin', '팀 관리자의 긴급 호출'],
  ['استدعاء عاجل من عضو الفريق', 'Emergency call from a team member', 'Notruf von einem Teammitglied', 'Allarme urgente da un membro', '팀 구성원의 긴급 호출'],
  ['افتح الموقع على الخريطة', 'Open the location on the map', 'Standort auf der Karte öffnen', 'Apri la posizione sulla mappa', '지도에서 위치 열기'],
  ['موقع الاستدعاء', 'Alert location', 'Notruf-Standort', 'Posizione allarme', '알림 위치'],
  ['على الخريطة', 'On the map', 'Auf der Karte', 'Sulla mappa', '지도에서'],
  ['المسؤول والمساعد: اكتب أي جملة بين قوسين وبتضرب الصفارة فورًا على كل الأجهزة. أي عضو يكتب «استدعاء الفريق» بيعمل نفس الحاجة.', 'Admin and assistant: write any sentence in brackets and the siren fires on every device at once. Any member writing “team call” does the same.', 'Admin und Assistent: eine beliebige Klammer-Bemerkung löst sofort die Sirene aus. Jedes Mitglied kann „Team rufen“ schreiben.', 'Admin e assistente: una frase tra parentesi fa suonare la sirena su tutti i dispositivi. Ogni membro può scrivere “chiamata squadra”.', '관리자·보조 관리자: 괄호 안에 문장을 쓰면 모든 기기에서 사이렌이 울립니다. 구성원은 “팀 호출”이라고 쓰면 됩니다.'],
  ['الصفارة شغالة — الجملة بقت استدعاء', 'Siren on — your sentence became an alert', 'Sirene an — dein Satz ist ein Notruf', 'Sirena attiva — la frase è un allarme', '사이렌 작동 — 문장이 알림으로 등록되었습니다'],
  ['تم تسجيل إنك في الطريق — الوقت والمسافة بيتحسبوا', 'Logged that you are on the way — time and distance are being calculated', 'Als unterwegs erfasst — Zeit und Entfernung werden berechnet', 'Registrato in arrivo — tempo e distanza in calcolo', '이동 중으로 기록됨 — 시간과 거리 계산 중'],
  ['المسافة المتبقية', 'Distance left', 'Restentfernung', 'Distanza rimanente', '남은 거리'],
  ['وقت الوصول المتبقي', 'Time left to arrive', 'Restzeit bis Ankunft', 'Tempo rimanente', '도착까지 남은 시간'],
  ['بيانات التواصل بتظهر للمسؤول والمساعد بس.', 'Contact details are visible to the admin and assistant only.', 'Kontaktdaten sehen nur Admin und Assistent.', 'I contatti sono visibili solo ad admin e assistente.', '연락처는 관리자와 보조 관리자만 볼 수 있습니다.'],
  ['مواقع الأعضاء بتظهر على الخريطة للمسؤول والمساعد بس — انت بتشوف موقعك.', 'Member locations are on the map for the admin and assistant only — you see your own.', 'Standorte sehen nur Admin und Assistent — du siehst deinen eigenen.', 'Le posizioni le vedono solo admin e assistente — tu vedi la tua.', '구성원 위치는 관리자·보조 관리자만 볼 수 있습니다 — 본인 위치만 표시됩니다.'],
  ['مساعد المسؤول', 'Assistant admin', 'Stellvertreter', 'Assistente', '보조 관리자'],

  // ── اللاسلكي ──
  ['اللاسلكي', 'Radio', 'Funk', 'Radio', '무선'],
  ['موجة مخصصة', 'Custom wave', 'Eigene Welle', 'Onda personalizzata', '사용자 채널'],
  ['الموجة الأولى', 'Wave 1', 'Welle 1', 'Onda 1', '채널 1'],
  ['الموجة التانية', 'Wave 2', 'Welle 2', 'Onda 2', '채널 2'],
  ['الموجة التالتة', 'Wave 3', 'Welle 3', 'Onda 3', '채널 3'],
  ['القناة', 'Channel', 'Kanal', 'Canale', '채널'],
  ['اضبط على قناة', 'Tune to a channel', 'Auf einen Kanal stellen', 'Sintonizza un canale', '채널 선택'],
  ['اللي على نفس القناة', 'On the same channel', 'Auf demselben Kanal', 'Sullo stesso canale', '같은 채널'],
  ['مفيش حد على القناة دي لسه', 'Nobody on this channel yet', 'Noch niemand auf diesem Kanal', 'Nessuno su questo canale', '아직 이 채널에 아무도 없습니다'],
  ['اكتب على القناة…', 'Talk on the channel…', 'Auf den Kanal sprechen…', 'Parla sul canale…', '채널에 말하기…'],
  ['أنت على قناة {c}', 'You are on channel {c}', 'Du bist auf Kanal {c}', 'Sei sul canale {c}', '채널 {c}에 있습니다'],
  ['تغيير القناة', 'Change channel', 'Kanal wechseln', 'Cambia canale', '채널 변경'],
  ['خروج من القناة', 'Leave the channel', 'Kanal verlassen', 'Lascia il canale', '채널 나가기'],
  ['عضوية الموجة المخصصة', 'Custom wave members', 'Mitglieder der eigenen Welle', 'Membri onda personalizzata', '사용자 채널 구성원'],
  ['المسؤول والمساعد بيضيفوا اللي هما عاوزينه.', 'The admin and assistant add whoever they want.', 'Admin und Assistent fügen hinzu, wen sie wollen.', 'Admin e assistente aggiungono chi vogliono.', '관리자와 보조 관리자가 원하는 사람을 추가합니다.'],
  ['إضافة عضو', 'Add member', 'Mitglied hinzufügen', 'Aggiungi membro', '구성원 추가'],
  ['خروج من الموجة المخصصة', 'Leave the custom wave', 'Eigene Welle verlassen', 'Esci dall’onda personalizzata', '사용자 채널 나가기'],
  ['غادرت الموجة المخصصة', 'You left the custom wave', 'Du hast die eigene Welle verlassen', 'Hai lasciato l’onda personalizzata', '사용자 채널에서 나왔습니다'],
  ['انت في الموجة المخصصة', 'You are in the custom wave', 'Du bist in der eigenen Welle', 'Sei nell’onda personalizzata', '사용자 채널에 있습니다'],
  ['الموجة المخصصة للمسؤول والمساعد واللي يضيفوه بس — مش مفتوحة لباقي الفريق.', 'The custom wave is only for the admin, the assistant and whoever they add — not open to the rest of the team.', 'Die eigene Welle ist nur für Admin, Assistent und Eingeladene — nicht für das ganze Team.', 'L’onda personalizzata è solo per admin, assistente e invitati.', '사용자 채널은 관리자·보조 관리자와 초대된 사람만 사용합니다.'],
  ['تمت الإضافة', 'Added', 'Hinzugefügt', 'Aggiunto', '추가됨'],
  ['تمت الإزالة', 'Removed', 'Entfernt', 'Rimosso', '제거됨'],
  ['مش مسموح لك تدخل الموجة المخصصة — كلّم المسؤول أو المساعد.', 'You are not allowed into the custom wave — contact the admin or assistant.', 'Kein Zugang zur eigenen Welle — Admin oder Assistent fragen.', 'Non hai accesso all’onda personalizzata — contatta l’admin.', '사용자 채널에 입장할 수 없습니다 — 관리자에게 문의하세요.'],
  ['تعذر إرسال الرسالة على القناة', 'Could not send on the channel', 'Senden auf dem Kanal fehlgeschlagen', 'Invio sul canale non riuscito', '채널 전송에 실패했습니다'],
  ['مفيش رسائل على القناة دي لسه.', 'No messages on this channel yet.', 'Noch keine Nachrichten auf diesem Kanal.', 'Nessun messaggio su questo canale.', '이 채널에 아직 메시지가 없습니다.'],
  ['قناة مفتوحة لكل الفريق — 50 تردد من 1 لـ 50.', 'An open channel for the whole team — 50 frequencies from 1 to 50.', 'Offener Kanal für das ganze Team — 50 Frequenzen von 1 bis 50.', 'Canale aperto a tutta la squadra — 50 frequenze da 1 a 50.', '팀 전체에 열린 채널 — 1부터 50까지 50개 주파수.'],
  ['ضبط يدوي', 'Manual tune', 'Manuell abstimmen', 'Sintonia manuale', '수동 조정'],
  ['اضبط', 'Tune', 'Abstimmen', 'Sintonizza', '조정'],
  ['اكتب آخر رقم بس (12) أو العنوان كامل (192.168.1.12).', 'Type just the last number (12) or the full address (192.168.1.12).', 'Nur die letzte Zahl (12) oder die ganze Adresse (192.168.1.12) eingeben.', 'Scrivi solo l’ultimo numero (12) o l’indirizzo completo (192.168.1.12).', '마지막 숫자(12) 또는 전체 주소(192.168.1.12)를 입력하세요.'],
  ['اكتب رقم قناة من 1 لـ {n} — مثال 192.168.1.12 أو 12.', 'Enter a channel number from 1 to {n} — e.g. 192.168.1.12 or 12.', 'Kanalnummer von 1 bis {n} eingeben — z. B. 192.168.1.12 oder 12.', 'Inserisci un numero di canale da 1 a {n} — es. 192.168.1.12 o 12.', '1부터 {n} 사이의 채널 번호를 입력하세요 — 예: 192.168.1.12 또는 12.'],
  ['القناة {c} مشغولة — ممكن تنضم أو تختار غيرها.', 'Channel {c} is busy — you can join it or pick another.', 'Kanal {c} ist belegt — du kannst beitreten oder einen anderen wählen.', 'Il canale {c} è occupato — puoi entrare o sceglierne un altro.', '채널 {c}은(는) 사용 중입니다 — 참여하거나 다른 채널을 고르세요.'],

  // ── المهمات: التاريخ والتذكيرات ──
  ['تاريخ المهمة', 'Mission date', 'Auftragsdatum', 'Data missione', '임무 날짜'],
  ['لو حطيت تاريخ، العضو بيوصله تذكيرين: قبلها بيوم وقبلها بساعة.', 'With a date set, the assignee gets two reminders: a day before and an hour before.', 'Mit Datum bekommt die zugewiesene Person zwei Erinnerungen: einen Tag und eine Stunde vorher.', 'Con una data, l’assegnato riceve due promemoria: un giorno e un’ora prima.', '날짜를 넣으면 담당자에게 하루 전과 한 시간 전 두 번 알림이 갑니다.'],
  ['{d} الساعة {t}', '{d} at {t}', '{d} um {t}', '{d} alle {t}', '{d} {t}'],
  ['تذكير قبل يوم', 'A day before', 'Ein Tag vorher', 'Un giorno prima', '하루 전 알림'],
  ['تذكير قبل ساعة', 'An hour before', 'Eine Stunde vorher', 'Un’ora prima', '한 시간 전 알림'],

  // ── فكر القائد بمهمة ──
  ['فكر القائد بمهمة', 'Suggest a mission', 'Auftrag vorschlagen', 'Proponi una missione', '임무 제안'],
  ['ابعت مهمة للمسؤول — هو اللي يقبلها أو يرفضها.', 'Send a mission to the admin — they accept or reject it.', 'Sende einen Auftrag an den Admin — er nimmt an oder lehnt ab.', 'Invia una missione all’admin — accetta o rifiuta.', '관리자에게 임무를 보내면 수락하거나 거절합니다.'],
  ['اسم المهمة', 'Mission title', 'Auftragstitel', 'Titolo missione', '임무 이름'],
  ['اكتب الفكرة للمسؤول', 'Write the idea for the admin', 'Schreib die Idee für den Admin', 'Scrivi l’idea per l’admin', '관리자에게 보낼 내용'],
  ['ابعت للمسؤول', 'Send to admin', 'An den Admin', 'Invia all’admin', '관리자에게 보내기'],
  ['تم الإرسال — الفكرة عند المسؤول', 'Sent — the admin has it', 'Gesendet — der Admin hat sie', 'Inviata — l’admin la vede', '전송됨 — 관리자에게 도착'],
  ['تعذر الإرسال — جرّب تاني', 'Could not send — try again', 'Senden fehlgeschlagen — nochmal versuchen', 'Invio non riuscito — riprova', '전송 실패 — 다시 시도'],
  ['اكتب اسم المهمة الأول', 'Write the mission title first', 'Erst den Auftragstitel eingeben', 'Scrivi prima il titolo', '임무 이름을 먼저 입력하세요'],
  ['تعذر إتمام الطلب — جرّب تاني', 'Could not complete — try again', 'Konnte nicht abgeschlossen werden — nochmal', 'Operazione non riuscita — riprova', '처리 실패 — 다시 시도'],
  ['أفكاري', 'My ideas', 'Meine Ideen', 'Le mie idee', '내 제안'],
  ['أفكار الفريق', 'Team ideas', 'Team-Ideen', 'Idee della squadra', '팀 제안'],
  ['مفيش أفكار لسه.', 'No ideas yet.', 'Noch keine Ideen.', 'Nessuna idea per ora.', '아직 제안이 없습니다.'],
  ['مفيش أفكار بانتظار قرارك.', 'No ideas waiting for you.', 'Keine Ideen warten auf dich.', 'Nessuna idea in attesa.', '대기 중인 제안이 없습니다.'],
  ['بانتظار القرار', 'Awaiting decision', 'Wartet auf Entscheidung', 'In attesa', '결정 대기'],
  ['اتقبلت', 'Accepted', 'Angenommen', 'Accettata', '수락됨'],
  ['اترفضت', 'Rejected', 'Abgelehnt', 'Rifiutata', '거절됨'],
  ['قبلها', 'Accept', 'Annehmen', 'Accetta', '수락'],
  ['ارفضها', 'Reject', 'Ablehnen', 'Rifiuta', '거절'],
  ['سبب الرفض (اختياري)', 'Reason (optional)', 'Grund (optional)', 'Motivo (facoltativo)', '사유 (선택)'],
  ['العضو المسؤول عن المهمة', 'Member in charge', 'Zuständiges Mitglied', 'Membro assegnato', '담당 구성원'],
  ['اختار العضو', 'Choose a member', 'Mitglied wählen', 'Scegli un membro', '구성원 선택'],
  ['اتقبلت المهمة واتسجلت في المهمات', 'Mission accepted and filed', 'Auftrag angenommen und angelegt', 'Missione accettata e registrata', '임무가 수락되어 등록됨'],
  ['اترفضت الفكرة', 'Idea rejected', 'Idee abgelehnt', 'Idea rifiutata', '제안이 거절됨'],
  ['الفكرة بتوصل للمسؤول والمساعد بس — باقي الفريق مش شايفها.', 'The idea reaches the admin and assistant only — the rest of the team never sees it.', 'Die Idee sehen nur Admin und Assistent — der Rest des Teams nicht.', 'L’idea arriva solo all’admin e all’assistente — il resto della squadra non la vede.', '제안은 관리자와 보조 관리자만 볼 수 있습니다.'],
  ['مهمة جديدة من فكرة', 'New mission from an idea', 'Neuer Auftrag aus einer Idee', 'Nuova missione da un’idea', '제안에서 새 임무'],
  ['المسؤول أو المساعد بس بيقدروا يقبلوا أو يرفضوا.', 'Only the admin or assistant can accept or reject.', 'Nur Admin oder Assistent können annehmen oder ablehnen.', 'Solo l’admin o l’assistente possono accettare o rifiutare.', '관리자와 보조 관리자만 수락·거절할 수 있습니다.'],
  ['ملاحظات (تعليمات، عتاد، زميل معاه)', 'Notes (orders, gear, a partner)', 'Notizen (Auftrag, Ausrüstung, Begleitung)', 'Note (ordini, attrezzatura, collega)', '메모(지시·장비·동행)'],
  ['المكان / نقطة الانطلاق', 'Place / start point', 'Ort / Startpunkt', 'Luogo / partenza', '장소 / 출발점'],
  ['وقت الخروج المتوقع', 'Expected departure', 'Geplante Abfahrt', 'Partenza prevista', '예정 출발 시각'],
  ['ملاحظات', 'Notes', 'Notizen', 'Note', '메모'],
  // ── إذن التنبيهات أول فتحة ──
  ['إذن التنبيهات', 'Notifications permission', 'Benachrichtigungen erlauben', 'Permesso notifiche', '알림 권한'],
  ['عشان الاستدعاء يوصل لموبايلك وانت مش فاتح التطبيق، لازم تسمح بالتنبيهات وتثبّت التطبيق.', 'So an alert reaches your phone while the app is closed, allow notifications and install the app.', 'Damit ein Notruf dein Handy bei geschlossener App erreicht, erlaube Benachrichtigungen und installiere die App.', 'Perché un allarme arrivi al telefono ad app chiusa, consenti le notifiche e installa l’app.', '앱이 닫혀 있어도 알림을 받으려면 알림을 허용하고 앱을 설치하세요.'],
  ['١ · التنبيهات', '1 · Notifications', '1 · Benachrichtigungen', '1 · Notifiche', '1 · 알림'],
  ['٢ · تثبيت التطبيق', '2 · Install the app', '2 · App installieren', '2 · Installa l’app', '2 · 앱 설치'],
  ['اسمح بالتنبيهات', 'Allow notifications', 'Benachrichtigungen erlauben', 'Consenti notifiche', '알림 허용'],
  ['مفعّلة على الجهاز ده', 'On for this device', 'Auf diesem Gerät aktiv', 'Attive su questo dispositivo', '이 기기에서 켜짐'],
  ['مش مفعّلة على الجهاز ده', 'Off for this device', 'Auf diesem Gerät aus', 'Disattivate su questo dispositivo', '이 기기에서 꺼짐'],
  ['التطبيق متثبّت على موبايلك', 'Installed on your phone', 'Auf deinem Handy installiert', 'Installata sul telefono', '휴대폰에 설치됨'],
  ['مش متثبّت — التنبيه بيفضل مقفول', 'Not installed — alerts stay blocked', 'Nicht installiert — Alarme bleiben gesperrt', 'Non installata — gli allarmi restano bloccati', '설치 안 됨 — 알림이 차단됩니다'],
  ['دوس «تثبيت التطبيق» وهيظهرلك زرار التثبيت على طول.', 'Tap “Install the app” and the install prompt appears right away.', 'Tippe auf „App installieren“ — die Installationsabfrage erscheint sofort.', 'Tocca “Installa l’app” e appare subito la richiesta di installazione.', '“앱 설치”를 누르면 설치 창이 바로 나타납니다.'],
  ['مفيش إذن «تشغيل في الخلفية» في تطبيقات المتصفح — التطبيق بيشتغل وانت فاتحه، والتنبيهات هي اللي بتوصل وانت مقفله. الموبايل المطفي مش بيوصله حاجة.', 'Browsers grant no “run in the background” permission — the app runs while it is open, and notifications are what reach you while it is closed. A powered-off phone receives nothing.', 'Browser kennen keine Berechtigung „im Hintergrund ausführen“ — die App läuft, solange sie offen ist, und bei geschlossener App kommen nur Benachrichtigungen an. Ein ausgeschaltetes Handy erhält nichts.', 'I browser non prevedono un permesso “esecuzione in background” — l’app funziona mentre è aperta, e ad app chiusa arrivano solo le notifiche. Un telefono spento non riceve nulla.', '브라우저에는 “백그라운드 실행” 권한이 없습니다 — 앱은 열려 있을 때 동작하고, 닫혀 있을 때는 알림만 도착합니다. 전원이 꺼진 휴대폰에는 아무것도 오지 않습니다.'],
  ['فعّل التنبيهات من إعدادات الموبايل عشان الاستدعاء يوصلك.', 'Turn notifications on from your phone settings so alerts reach you.', 'Aktiviere Benachrichtigungen in den Handy-Einstellungen, damit Notrufe ankommen.', 'Attiva le notifiche dalle impostazioni del telefono per ricevere gli allarmi.', '휴대폰 설정에서 알림을 켜야 알림이 도착합니다.'],
  ['التنبيهات مرفوضة — تقدر تسمح بيها من إعدادات الموبايل.', 'Notifications are blocked — you can allow them from your phone settings.', 'Benachrichtigungen blockiert — in den Handy-Einstellungen erlaubbar.', 'Notifiche bloccate — puoi consentirle dalle impostazioni del telefono.', '알림이 차단되었습니다 — 휴대폰 설정에서 허용할 수 있습니다.'],
  ['مش عارفين نطلب الإذن على الجهاز ده — فعّلها من إعدادات الموبايل.', 'This device did not offer the permission prompt — turn it on from phone settings.', 'Dieses Gerät zeigt die Abfrage nicht — in den Handy-Einstellungen aktivieren.', 'Questo dispositivo non mostra la richiesta — attivale dalle impostazioni del telefono.', '이 기기에서는 권한 요청이 뜨지 않습니다 — 휴대폰 설정에서 켜세요.'],
  ['على الآيفون: من سفاري اضغط زر المشاركة ← إضافة إلى الشاشة الرئيسية.', 'On iPhone: in Safari tap Share → Add to Home Screen.', 'Auf dem iPhone: in Safari Teilen → Zum Home-Bildschirm.', 'Su iPhone: in Safari tocca Condividi → Aggiungi alla schermata Home.', '아이폰: Safari에서 공유 → 홈 화면에 추가.'],
  ['تثبيت التطبيق من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية».', 'Install from the browser menu: “Add to Home Screen”.', 'Installation über das Browsermenü: „Zum Home-Bildschirm“.', 'Installa dal menu del browser: “Aggiungi alla schermata Home”.', '브라우저 메뉴에서 설치: “홈 화면에 추가”.'],
  ['التطبيق اتثبّت على موبايلك.', 'The app was installed on your phone.', 'Die App wurde auf deinem Handy installiert.', 'L’app è stata installata sul telefono.', '앱이 휴대폰에 설치되었습니다.'],
  ['تم', 'Done', 'Fertig', 'Fatto', '완료'],
  ['تمام', 'OK', 'OK', 'OK', '확인'],
  ['بعدين', 'Later', 'Später', 'Dopo', '나중에'],
  // ── صفحة الترحيب ──
  ['منصة تنسيق ميداني لفرق التدخل أثناء الطوارئ', 'A field coordination platform for emergency response teams', 'Eine Einsatzkoordinationsplattform für Notfallteams', 'Una piattaforma di coordinamento sul campo per le squadre di emergenza', '비상 대응팀을 위한 현장 조정 플랫폼'],
  ['دور الفريق', 'The team’s role', 'Die Rolle des Teams', 'Il ruolo della squadra', '팀의 역할'],
  ['فرق التدخل أثناء الطوارئ: الهلال الأحمر المصري', 'Emergency response teams: the Egyptian Red Crescent', 'Notfall-Interventionsteams: der Ägyptische Rote Halbmond', 'Squadre di intervento d’emergenza: la Mezzaluna Rossa Egiziana', '비상 대응팀: 이집트 적신월사'],
  ['التعريف', 'Introduction', 'Einführung', 'Introduzione', '소개'],
  ['شهدت مصر خلال السنوات الثلاث الماضية أحداث عنف متكررة، نجم عنها العديد من الإصابات والوفيات. ومن ثم كان تشكيل فرق الإسعافات الأولية في حالات الطوارئ ضروريًا. وفي ضوء هذه الأحداث، زودت اللجنة الدولية الهلال الأحمر المصري بمعدات التدريب اللازمة والدعم الذي يحتاجه لتشكيل فرق العمل في حالات الطوارئ. ومنذ ذلك الحين، تدخلت فرق العمل في حالات الطوارئ بنجاح في حالات عديدة، حيث وفرت الإسعافات الأولية وساعدت على إجلاء آلاف المصابين خلال أحداث عنف متكررة في مصر.', 'Over the past three years Egypt has witnessed repeated outbreaks of violence that left many injured and dead. Forming first-aid teams for emergencies therefore became essential. In light of these events, the International Committee provided the Egyptian Red Crescent with the training equipment and support it needed to form emergency response teams. Since then those teams have intervened successfully in many situations, providing first aid and helping evacuate thousands of injured people during repeated outbreaks of violence in Egypt.', 'In den vergangenen drei Jahren erlebte Ägypten wiederholte Gewaltausbrüche, die viele Verletzte und Tote forderten. Die Bildung von Erste-Hilfe-Teams für Notfälle war daher unerlässlich. Angesichts dieser Ereignisse stattete das Internationale Komitee den Ägyptischen Roten Halbmond mit der nötigen Trainingsausrüstung und Unterstützung aus, um Notfallteams zu bilden. Seitdem haben diese Teams in vielen Lagen erfolgreich eingegriffen, Erste Hilfe geleistet und bei wiederholten Gewaltausbrüchen in Ägypten Tausenden Verletzten bei der Evakuierung geholfen.', 'Negli ultimi tre anni l’Egitto ha vissuto ripetuti episodi di violenza che hanno causato molti feriti e morti. Formare squadre di primo soccorso per le emergenze è quindi diventato essenziale. Alla luce di questi eventi, il Comitato Internazionale ha fornito alla Mezzaluna Rossa Egiziana le attrezzature di formazione e il supporto necessari per costituire squadre di intervento d’emergenza. Da allora queste squadre sono intervenute con successo in molte situazioni, prestando primo soccorso e aiutando a evacuare migliaia di feriti durante i ripetuti episodi di violenza in Egitto.', '지난 3년 동안 이집트에서는 반복된 폭력 사태로 많은 사상자가 발생했습니다. 그래서 비상 상황을 위한 응급처치팀 구성이 꼭 필요해졌습니다. 이러한 상황을 고려해 국제위원회는 이집트 적신월사에 비상 대응팀을 구성할 수 있도록 필요한 훈련 장비와 지원을 제공했습니다. 그 이후 이 팀들은 여러 상황에서 성공적으로 활동하며 응급처치를 제공하고, 이집트의 반복된 폭력 사태에서 수천 명의 부상자 대피를 도왔습니다.'],
  ['ادخل التطبيق', 'Enter the app', 'App öffnen', 'Entra nell’app', '앱 들어가기'],
  ['اعرض صفحة الترحيب', 'Show the welcome page', 'Willkommensseite anzeigen', 'Mostra la pagina di benvenuto', '환영 페이지 보기'],
  ['مرحبًا بك في فريق الطوارئ', 'Welcome to the Emergency Team', 'Willkommen beim Notfallteam', 'Benvenuto nella squadra di emergenza', '비상 팀에 오신 것을 환영합니다'],
  ['الهلال الأحمر المصري', 'Egyptian Red Crescent', 'Ägyptischer Roter Halbmond', 'Mezzaluna Rossa Egiziana', '이집트 적신월사'],
]

const INDEX = { en: new Map(), de: new Map(), it: new Map(), ko: new Map() }
const EXTRA_PACKS = [fr]
const ORDER = ['ar', 'en', 'de', 'it', 'ko']
for (const row of ROWS) {
  for (let i = 1; i < ORDER.length; i += 1) {
    INDEX[ORDER[i]].set(row[0], row[i])
  }
}

let current = 'ar'

export function initLang() {
  try {
    const saved = window.localStorage.getItem(LANG_KEY)
    if (saved && LANGS.some((l) => l.code === saved)) current = saved
  } catch {
    /* private mode — Arabic it is */
  }
  return current
}

export function getLang() {
  return current
}

export function setLang(code) {
  current = LANGS.some((l) => l.code === code) ? code : 'ar'
  try {
    window.localStorage.setItem(LANG_KEY, current)
  } catch {
    /* ignore */
  }
  return current
}

export function dirOf(code = current) {
  return code === 'ar' ? 'rtl' : 'ltr'
}

export function localeOf(code = current) {
  return LOCALITY[code] || LOCALITY.en
}

export function isRTL() {
  return current === 'ar'
}

/**
 * t('نص عربي', { n: 3 }) — بيرجع النص بلغة الواجهة، ولو الترجمة ناقصة بيرجع العربي.
 */
export function t(ar, vars) {
  let out = ar
  if (current !== 'ar') {
    const hit = INDEX[current] && INDEX[current].get(ar)
    if (hit) out = hit
  }
  if (!vars) return out
  return String(out).replace(/\{(\w+)\}/g, (m, k) => (vars[k] == null ? m : String(vars[k])))
}

// أرقام دايمًا لاتينية — أوضح في الإحداثيات والعدادات
export function num(v) {
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n)) return String(v ?? '')
  return n.toLocaleString('en-US')
}

export function timeAgoT(iso) {
  if (!iso) return ''
  const ts = new Date(iso).getTime()
  if (Number.isNaN(ts)) return ''
  const s = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (s < 45) return t('الآن')
  const m = Math.floor(s / 60)
  if (m < 60) return t('قبل {n} دقيقة', { n: m })
  const h = Math.floor(m / 60)
  if (h < 24) return t('قبل {n} ساعة', { n: h })
  const d = Math.floor(h / 24)
  if (d < 30) return t('قبل {n} يوم', { n: d })
  return new Date(iso).toLocaleDateString(localeOf())
}

export function clockT(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleTimeString(localeOf(), { hour: '2-digit', minute: '2-digit' })
}

export function durT(ms) {
  if (ms == null || !Number.isFinite(ms) || ms < 0) return '—'
  const total = Math.round(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const unit = (n, ar) => t(ar).replace('{n}', n)
  if (h > 0) return `${unit(h, '{n} س')} ${unit(m, '{n} د')}`
  if (m > 0) return `${unit(m, '{n} د')} ${unit(s, '{n} ث')}`
  return unit(s, '{n} ث')
}

export function distT(meters) {
  if (meters == null || Number.isNaN(meters)) return ''
  if (meters < 950) return `${t('{n} م').replace('{n}', Math.round(meters / 10) * 10)}`
  return `${t('{n} كم').replace('{n}', (meters / 1000).toFixed(1))}`
}

// وحدات زمنية قصيرة ومقاييس مسافة (بتتفك عند العرض)
ROWS.push(
  ['{n} ث', '{n}s', '{n} Sek.', '{n}s', '{n}초'],
  ['{n} د', '{n}m', '{n} Min.', '{n}m', '{n}분'],
  ['{n} س', '{n}h', '{n} Std.', '{n}h', '{n}시간'],
  ['{n} م', '{n} m', '{n} m', '{n} m', '{n}m'],
  ['{n} كم', '{n} km', '{n} km', '{n} km', '{n}km'],
  ['كم/س', 'km/h', 'km/h', 'km/h', 'km/h'],
)
// ── شاشة البداية: حقوق التصميم ──
ROWS.push(
  ['صمم بواسطة', 'Designed by', 'Entworfen von', 'Progettato da', '디자인'],
  ['مسجل ملكية فكرية لصالحه', 'Registered intellectual property', 'Eingetragenes geistiges Eigentum', 'Proprietà intellettuale registrata', '지적 재산권 등록됨'],
  ['اضغط للمتابعة', 'Tap to continue', 'Tippen zum Fortfahren', 'Tocca per continuare', '탭하여 계속'],
)
for (let i = ROWS.length - 3; i < ROWS.length; i += 1) {
  const row = ROWS[i]
  if (!row || row.length < 5) continue
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

for (let i = ROWS.length - 9; i < ROWS.length - 3; i += 1) {
  const row = ROWS[i]
  if (!row || row.length < 5) continue
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── تعديل الرسائل وحذفها ──
const LATE_ROWS = [
  ['حفظ', 'Save', 'Speichern', 'Salva', '저장'],
  ['تعديل الرسالة', 'Edit message', 'Nachricht bearbeiten', 'Modifica messaggio', '메시지 수정'],
  ['حذف الرسالة', 'Delete message', 'Nachricht löschen', 'Elimina messaggio', '메시지 삭제'],
  ['اتعدلت', 'edited', 'bearbeitet', 'modificato', '수정됨'],
  ['حذف الرسالة دي؟ مش هتظهر تاني عند حد.', 'Delete this message? It disappears for everyone.', 'Diese Nachricht löschen? Sie verschwindet für alle.', 'Eliminare questo messaggio? Sparisce per tutti.', '이 메시지를 삭제할까요? 모두에게서 사라집니다.'],
  ['حذف رسالة {n}؟ مش هتظهر تاني عند حد.', 'Delete the message from {n}? It disappears for everyone.', 'Nachricht von {n} löschen? Sie verschwindet für alle.', 'Eliminare il messaggio di {n}? Sparisce per tutti.', '{n}님의 메시지를 삭제할까요? 모두에게서 사라집니다.'],
  ['الرسالة فاضية — اكتب حاجة أو الغي التعديل', 'The message is empty — write something or cancel', 'Nachricht ist leer — schreibe etwas oder brich ab', 'Il messaggio è vuoto — scrivi qualcosa o annulla', '메시지가 비어 있습니다 — 내용을 쓰거나 취소하세요'],
  ['اتعدلت الرسالة', 'Message updated', 'Nachricht aktualisiert', 'Messaggio aggiornato', '메시지가 수정되었습니다'],
  ['تعذر تعديل الرسالة — المسموح لصاحبها بس', 'Could not edit — only the sender can change it', 'Bearbeiten nicht erlaubt — nur der Absender', 'Modifica non consentita — solo il mittente', '수정할 수 없습니다 — 보낸 사람만 가능합니다'],
  ['تم حذف الرسالة', 'Message deleted', 'Nachricht gelöscht', 'Messaggio eliminato', '메시지가 삭제되었습니다'],
  ['تعذر حذف الرسالة — المسموح لصاحبها أو المسؤول', 'Could not delete — only the sender or the admin', 'Löschen nicht erlaubt — nur Absender oder Admin', 'Eliminazione non consentita — solo mittente o admin', '삭제할 수 없습니다 — 보낸 사람이나 관리자만 가능합니다'],
]
for (const row of LATE_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── صفحة الإعدادات ──
const SETTINGS_ROWS = [
  ['الإعدادات', 'Settings', 'Einstellungen', 'Impostazioni', '설정'],
  ['بياناتي', 'My details', 'Meine Daten', 'I miei dati', '내 정보'],
  ['حالتي', 'My status', 'Mein Status', 'Il mio stato', '내 상태'],
  ['الشاشة والصفارة', 'Screen & siren', 'Bildschirm & Sirene', 'Schermo e sirena', '화면 및 사이렌'],
  ['عن التطبيق', 'About the app', 'Über die App', 'Informazioni sull’app', '앱 정보'],
  ['إدارة الحساب', 'Manage account', 'Konto verwalten', 'Gestisci account', '계정 관리'],
  ['التنبيهات والتثبيت', 'Notifications & install', 'Benachrichtigungen & Installation', 'Notifiche e installazione', '알림 및 설치'],
  ['حفظ البيانات', 'Save details', 'Daten speichern', 'Salva i dati', '정보 저장'],
  ['اتحفظت بياناتك', 'Your details are saved', 'Deine Daten sind gespeichert', 'I tuoi dati sono salvati', '정보가 저장되었습니다'],
  ['اتحفظت حالتك', 'Your status is saved', 'Dein Status ist gespeichert', 'Il tuo stato è salvato', '상태가 저장되었습니다'],
  ['تعذر الحفظ، جرّب تاني', 'Could not save, try again', 'Speichern fehlgeschlagen, versuche es erneut', 'Salvataggio non riuscito, riprova', '저장하지 못했습니다. 다시 시도하세요'],
  ['الاسم لازم يكون مكتوب', 'A name is required', 'Ein Name ist erforderlich', 'Il nome è obbligatorio', '이름을 입력해야 합니다'],
  ['بياناتك بتظهر للمسؤول والمساعد بس، وانت اللي تعدّلها من هنا.', 'Your details are visible to the admin and assistant only — you edit them here.', 'Deine Daten sehen nur Admin und Assistent — bearbeiten kannst du sie hier.', 'I tuoi dati li vedono solo admin e assistente — li modifichi qui.', '내 정보는 관리자와 보조 관리자만 볼 수 있으며 여기서 수정합니다.'],
  ['الحالة دي بيشوفها الفريق في الدردشة والخريطة.', 'The team sees this status in chat and on the map.', 'Dein Team sieht diesen Status im Chat und auf der Karte.', 'La squadra vede questo stato in chat e sulla mappa.', '이 상태는 채팅과 지도에서 팀에게 표시됩니다.'],
  ['افتح «تشغيل مستمر» في المناوبات الطويلة عشان الشاشة متقفلش وانت فاتح التطبيق.', 'Turn on “Keep running” on long shifts so the screen stays on while the app is open.', 'Aktiviere „Weiterlaufen“ bei langen Schichten, damit der Bildschirm bei geöffneter App anbleibt.', 'Attiva “Resta attivo” nei turni lunghi per tenere lo schermo acceso con l’app aperta.', '긴 근무 중에는 화면이 꺼지지 않도록 “계속 실행”을 켜 두세요.'],
  ['مفعّل — الشاشة مش هتقفل', 'On — the screen stays awake', 'An — Bildschirm bleibt an', 'Attivo — lo schermo resta acceso', '켜짐 — 화면이 유지됩니다'],
  ['المتصفح ده مش سايب التطبيق يمنع قفل الشاشة — سيب الشاشة مفتوحة، وافتح التطبيق من الرابط المنشور.', 'This browser will not let the app keep the screen on — leave the screen unlocked and open the app from its published link.', 'Dieser Browser lässt die App den Bildschirm nicht wachhalten — lass den Bildschirm an und öffne die App über den veröffentlichten Link.', 'Questo browser non permette all’app di tenere lo schermo acceso — lascia lo schermo sbloccato e apri l’app dal link pubblicato.', '이 브라우저는 화면 유지를 허용하지 않습니다 — 화면을 켜 두고 게시된 링크로 앱을 여세요.'],
  ['جرّب الصفارة', 'Test the siren', 'Sirene testen', 'Prova la sirena', '사이렌 테스트'],
  ['إيقاف الصفارة', 'Stop the siren', 'Sirene stoppen', 'Ferma la sirena', '사이렌 중지'],
  ['الصفارة بتقف لوحدها بعد ثواني — جرّبها قبل المناوبة.', 'The siren stops by itself after a few seconds — test it before your shift.', 'Die Sirene stoppt nach ein paar Sekunden — teste sie vor der Schicht.', 'La sirena si ferma dopo qualche secondo — provala prima del turno.', '사이렌은 몇 초 뒤 자동으로 멈춥니다 — 근무 전에 테스트하세요.'],
  ['فريق الطوارئ — منصة تنسيق مغلقة لفريقك.', 'Emergency Team — a closed coordination platform for your team.', 'Notfallteam — eine geschlossene Plattform für dein Team.', 'Squadra di emergenza — una piattaforma chiusa per la tua squadra.', '비상 팀 — 팀을 위한 폐쇄형 협업 플랫폼.'],
  ['نسخ رابط التطبيق', 'Copy app link', 'App-Link kopieren', 'Copia link app', '앱 링크 복사'],
  ['ده رابط التطبيق المنشور — ابعت للناس تتثبّته منه، والتنبيهات بتشتغل عليه بس.', 'This is the published app link — share it so people install from it; notifications work only on it.', 'Das ist der veröffentlichte App-Link — teile ihn zum Installieren; Benachrichtigungen laufen nur dort.', 'Questo è il link pubblicato — condividilo per installare; le notifiche funzionano solo lì.', '게시된 앱 링크입니다 — 이 링크로 설치하도록 공유하세요. 알림은 여기서만 작동합니다.'],
  ['عشان الاستدعاء يوصل لموبايلك وانت مش فاتح التطبيق.', 'So alerts reach your phone while the app is closed.', 'Damit Notrufe dein Handy erreichen, während die App geschlossen ist.', 'Così gli allarmi arrivano al telefono anche con l’app chiusa.', '앱이 닫혀 있어도 알림이 도착하도록 합니다.'],
  ['٢ · تثبيت التطبيق', '2 · Install the app', '2 · App installieren', '2 · Installa l’app', '2 · 앱 설치'],

  // ── صوت الصفارة ──
  ['صوت الصفارة', 'Siren sound', 'Sirenenton', 'Suono della sirena', '사이렌 소리'],
  ['اختار الصوت — بيتحفظ على الجهاز ده وبيتعزف وقت أي استدعاء.', 'Pick a sound — it is saved on this device and plays on every alert.', 'Wähle einen Ton — er wird auf diesem Gerät gespeichert und bei jedem Notruf abgespielt.', 'Scegli un suono — viene salvato su questo dispositivo e suona a ogni allarme.', '소리를 선택하세요 — 이 기기에 저장되고 모든 알림에서 재생됩니다.'],
  ['السرينة الأساسية', 'The default siren', 'Standardsirene', 'Sirena predefinita', '기본 사이렌'],
  ['عويل الهجوم الجوي', 'Air-raid wail', 'Fliegeralarm-Heulton', 'Ululato antiaereo', '공습 사이렌'],
  ['صفير إلكتروني سريع', 'Fast electronic beep', 'Schneller Elektronik-Piepton', 'Bip elettronico rapido', '고속 전자음'],
  ['كلاكسون ثقيل', 'Heavy klaxon', 'Tiefer Klaxon', 'Clacson profondo', '저음 경적'],
  ['صفير حاد عالي', 'Piercing whistle', 'Greller Pfiff', 'Fischio acuto', '고음 경고음'],
  ['استمع', 'Listen', 'Anhören', 'Ascolta', '듣기'],
  ['اتحفظ صوت الصفارة على الجهاز ده', 'The siren sound is saved on this device', 'Der Sirenenton ist auf diesem Gerät gespeichert', 'Il suono della sirena è salvato su questo dispositivo', '사이렌 소리가 이 기기에 저장되었습니다'],

  // ── صورة العضو ──
  ['ارفع صورة', 'Upload a photo', 'Foto hochladen', 'Carica una foto', '사진 올리기'],
  ['غيّر الصورة', 'Change photo', 'Foto ändern', 'Cambia foto', '사진 변경'],
  ['شيل الصورة', 'Remove photo', 'Foto entfernen', 'Rimuovi foto', '사진 삭제'],
  ['اترفعت صورتك', 'Your photo is saved', 'Dein Foto ist gespeichert', 'La tua foto è salvata', '사진이 저장되었습니다'],
  ['اتشالت صورتك', 'Your photo is removed', 'Dein Foto wurde entfernt', 'La tua foto è stata rimossa', '사진이 삭제되었습니다'],
  ['تعذر رفع الصورة، جرّب تاني', 'Could not upload the photo, try again', 'Foto konnte nicht hochgeladen werden, versuche es erneut', 'Caricamento della foto non riuscito, riprova', '사진을 올리지 못했습니다. 다시 시도하세요'],
  ['صورتك بتظهر للفريق جنب اسمك في الدردشة والخريطة.', 'Your photo appears next to your name for the team in chat and on the map.', 'Dein Foto erscheint für das Team neben deinem Namen im Chat und auf der Karte.', 'La tua foto appare accanto al tuo nome per la squadra in chat e sulla mappa.', '사진은 채팅과 지도에서 이름 옆에 팀에게 표시됩니다.'],

  // ── رسالة صوتية على اللاسلكي ──
  ['اتبعثت الرسالة الصوتية على القناة', 'Voice message sent on the channel', 'Sprachnachricht auf dem Kanal gesendet', 'Messaggio vocale inviato sul canale', '채널에 음성 메시지를 보냈습니다'],
  ['بيتشغل…', 'Playing…', 'Wird abgespielt…', 'In riproduzione…', '재생 중…'],
  ['دوس المايك وسجّل — الرسالة الصوتية بتوصل كل اللي على القناة.', 'Tap the mic and record — the voice message reaches everyone on the channel.', 'Tippe auf das Mikrofon und nimm auf — die Sprachnachricht erreicht alle auf dem Kanal.', 'Tocca il microfono e registra — il messaggio vocale arriva a tutti sul canale.', '마이크를 눌러 녹음하세요 — 음성 메시지가 채널의 모든 사람에게 전달됩니다.'],

  // ── التثبيت على الآيفون ──
  ['تثبيت على الآيفون', 'Install on iPhone', 'Auf dem iPhone installieren', 'Installa su iPhone', '아이폰에 설치'],
  ['من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'From the browser menu (⋮) choose “Install app” or “Add to Home screen”.', 'Wähle im Browsermenü (⋮) „App installieren“ oder „Zum Startbildschirm hinzufügen“.', 'Dal menu del browser (⋮) scegli “Installa app” o “Aggiungi a schermata Home”.', '브라우저 메뉴(⋮)에서 “앱 설치” 또는 “홈 화면에 추가”를 선택하세요.'],
  ['إنت فاتح التطبيق من جوه تطبيق تاني — اضغط ⋯ أو القائمة واختار «فتح في المتصفح»، والأفضل سفاري.', 'You opened the app inside another app — tap ⋯ or the menu and choose “Open in browser”, Safari preferably.', 'Du hast die App in einer anderen App geöffnet — tippe auf ⋯ bzw. das Menü und wähle „Im Browser öffnen“, am besten Safari.', 'Hai aperto l’app dentro un’altra app — tocca ⋯ o il menu e scegli “Apri nel browser”, meglio Safari.', '다른 앱 안에서 열었습니다 — ⋯ 또는 메뉴에서 “브라우저에서 열기”를 선택하세요. Safari를 권장합니다.'],
  ['افتح التطبيق من متصفح سفاري (لو مفتوح في كروم: القائمة ← «فتح في سفاري»).', 'Open the app in Safari (if it is in Chrome: menu → “Open in Safari”).', 'Öffne die App in Safari (in Chrome: Menü → „In Safari öffnen“).', 'Apri l’app in Safari (se è in Chrome: menu → “Apri in Safari”).', 'Safari에서 앱을 여세요 (Chrome이라면 메뉴 → “Safari에서 열기”).'],
  ['اضغط زر المشاركة تحت — المربع اللي بسهم لفوق.', 'Tap the Share button below — the square with the arrow pointing up.', 'Tippe unten auf „Teilen“ — das Quadrat mit dem Pfeil nach oben.', 'Tocca il pulsante Condividi in basso — il quadrato con la freccia verso l’alto.', '아래 공유 버튼(위쪽 화살표가 있는 사각형)을 누르세요.'],
  ['اختار «إضافة إلى الشاشة الرئيسية» وبعدها «إضافة».', 'Choose “Add to Home screen”, then “Add”.', 'Wähle „Zum Startbildschirm hinzufügen“ und dann „Hinzufügen“.', 'Scegli “Aggiungi a schermata Home” e poi “Aggiungi”.', '“홈 화면에 추가”를 선택한 뒤 “추가”를 누르세요.'],
  ['افتح التطبيق من الأيقونة اللي ظهرت على الشاشة، وبعد كده دوس «اسمح بالتنبيهات» جوه التطبيق.', 'Open the app from the new icon on your screen, then tap “Allow notifications” inside it.', 'Öffne die App über das neue Symbol auf dem Bildschirm und tippe dann in der App auf „Benachrichtigungen erlauben“.', 'Apri l’app dalla nuova icona sullo schermo, poi tocca “Consenti notifiche” al suo interno.', '화면에 생긴 아이콘으로 앱을 연 뒤, 앱 안에서 “알림 허용”을 누르세요.'],
  ['التنبيهات على الآيفون بتشتغل من iOS 16.4 وأحدث، وبعد التثبيت على الشاشة الرئيسية بس — من المتصفح نفسه مفيش تنبيهات.', 'On iPhone notifications work from iOS 16.4 up, and only after installing to the Home screen — none from the browser itself.', 'Auf dem iPhone funktionieren Benachrichtigungen ab iOS 16.4 und nur nach Installation auf dem Startbildschirm — im Browser selbst nicht.', 'Su iPhone le notifiche funzionano da iOS 16.4 e solo dopo l’installazione nella schermata Home — non dal browser.', '아이폰 알림은 iOS 16.4 이상에서, 홈 화면에 설치한 뒤에만 작동합니다. 브라우저에서는 작동하지 않습니다.'],
]
for (const row of SETTINGS_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── التوجيه والمساعدة الميدانية + العمل من غير نت + الرسائل النصية ──
const DOC_ROWS = [
  ['التوجيه والمساعدة الميدانية', 'Field guidance & assistance', 'Feldleitung und Hilfe', 'Guida e assistenza sul campo', '현장 지도 및 지원'],
  ['صوّر الموقف قبل طلب المساعدة — الصور بتوصل الفريق مع الطلب.', 'Photograph the scene before asking for help — the photos reach the team with the request.', 'Fotografiere die Lage vor der Hilfeanfrage — die Fotos gehen mit.', 'Fotografa la scena prima di chiedere aiuto — le foto arrivano con la richiesta.', '도움을 요청하기 전에 현장을 촬영하세요 — 사진도 함께 전달됩니다.'],
  ['ابدأ الكاميرا', 'Start the camera', 'Kamera starten', 'Avvia la fotocamera', '카메라 시작'],
  ['الكاميرا مش متاحة — اختار صورة من الجهاز.', 'The camera is unavailable — pick a photo from the device.', 'Kamera nicht verfügbar — wähle ein Foto vom Gerät.', 'Fotocamera non disponibile — scegli una foto dal dispositivo.', '카메라를 사용할 수 없습니다 — 기기에서 사진을 선택하세요.'],
  ['التقط صورة', 'Take a photo', 'Foto aufnehmen', 'Scatta una foto', '사진 촬영'],
  ['صورة من الجهاز', 'Photo from device', 'Foto vom Gerät', 'Foto dal dispositivo', '기기에서 사진'],
  ['أقصى عدد {n} صور — كل صورة بتترفع مع الاستدعاء.', 'Up to {n} photos — each one uploads with the alert.', 'Bis zu {n} Fotos — jedes wird mit dem Notruf gesendet.', 'Fino a {n} foto — ognuna viene inviata con l’allarme.', '최대 {n}장 — 각 사진이 알림과 함께 전송됩니다.'],
  ['لازم صورة واحدة على الأقل قبل الإرسال.', 'At least one photo is needed before sending.', 'Vor dem Senden ist mindestens ein Foto nötig.', 'Serve almeno una foto prima dell’invio.', '보내기 전에 사진이 최소 한 장 필요합니다.'],
  ['أرسل طلب التوجيه والمساعدة', 'Send the assistance request', 'Hilfeanfrage senden', 'Invia la richiesta di assistenza', '지원 요청 보내기'],
  ['استدعاء عادي', 'Plain alert', 'Normaler Notruf', 'Allarme semplice', '일반 알림'],
  ['تم إرسال طلب التوجيه والمساعدة', 'Assistance request sent', 'Hilfeanfrage gesendet', 'Richiesta di assistenza inviata', '지원 요청을 보냈습니다'],
  ['مفيش نت — الاستدعاء محفوظ على جهازك وهيتبعت أول ما الشبكة ترجع، لكن الصور مش اترفعت.', 'No connection — the alert is saved on your phone and sends when the network is back, but the photos did not upload.', 'Keine Verbindung — der Notruf ist auf dem Handy gespeichert und geht später raus, die Fotos wurden aber nicht geladen.', 'Nessuna connessione — l’allarme è salvato sul telefono e partirà dopo, ma le foto non sono state caricate.', '연결 없음 — 알림은 기기에 저장되어 나중에 전송되지만 사진은 업로드되지 않았습니다.'],
  ['مفيش نت — الاستدعاء محفوظ على جهازك وهيتبعت أول ما الشبكة ترجع.', 'No connection — the alert is saved on your phone and sends when the network is back.', 'Keine Verbindung — der Notruf ist gespeichert und geht raus, sobald das Netz zurück ist.', 'Nessuna connessione — l’allarme è salvato e partirà quando torna la rete.', '연결 없음 — 알림은 기기에 저장되어 네트워크가 돌아오면 전송됩니다.'],
  ['شوف الاستدعاء', 'View the alert', 'Notruf ansehen', 'Vedi l’allarme', '알림 보기'],
  ['الصور ({n})', 'Photos ({n})', 'Fotos ({n})', 'Foto ({n})', '사진 ({n})'],
  ['عرض الصور', 'View photos', 'Fotos ansehen', 'Vedi le foto', '사진 보기'],
  ['إغلاق', 'Close', 'Schließen', 'Chiudi', '닫기'],
  ['صور الحدث', 'Scene photos', 'Fotos der Lage', 'Foto della scena', '현장 사진'],

  // ── اللي مش متصل: رسالة نصية ──
  ['مش متصلين دلوقتي', 'Offline right now', 'Gerade offline', 'Offline adesso', '지금 오프라인'],
  ['مش متصل', 'Offline', 'Offline', 'Offline', '오프라인'],
  ['الرسالة بتفتحلك تطبيق الرسائل على موبايلك وانت اللي بتدوس إرسال — التطبيق مش بيبعت رسائل لوحده.', 'The message opens your phone’s messaging app and you press send — the app cannot send texts by itself.', 'Die Nachricht öffnet die Nachrichten-App deines Handys, du drückst Senden — die App verschickt keine SMS selbst.', 'Il messaggio apre l’app SMS del telefono e sei tu a premere invia — l’app non invia SMS da sola.', '메시지는 휴대폰 문자 앱에서 열리며 직접 전송을 눌러야 합니다 — 앱이 문자를 대신 보내지는 않습니다.'],
  ['رسالة نصية', 'Text message', 'SMS', 'SMS', '문자'],
  ['مفيش رقم مسجّل', 'No number saved', 'Keine Nummer gespeichert', 'Nessun numero salvato', '저장된 번호 없음'],
  ['فيه {n} عضو مش متصل', '{n} members are offline', '{n} Mitglieder sind offline', '{n} membri sono offline', '{n}명이 오프라인입니다'],
  ['مش متصل (آخر ظهور {d})', 'Offline (last seen {d})', 'Offline (zuletzt {d})', 'Offline (ultimo accesso {d})', '오프라인 (마지막 접속 {d})'],

  // ── العمل من غير نت ──
  ['الشغل من غير نت', 'Working without internet', 'Arbeiten ohne Netz', 'Lavorare senza rete', '인터넷 없이 사용'],
  ['من غير نت: الاستدعاء بيتحفظ على جهازك ويتصعّد أول ما الشبكة ترجع، والرسائل النصية بتوصل من موبايلك عادي. الخريطة والدردشة والصور بتحتاج نت.', 'Without internet: the alert is saved on your phone and goes out when the network is back, and text messages still leave your phone normally. The map, chat and photos need a connection.', 'Ohne Netz: Der Notruf wird auf dem Handy gespeichert und geht raus, sobald das Netz zurück ist, SMS verlassen dein Handy weiterhin. Karte, Chat und Fotos brauchen eine Verbindung.', 'Senza rete: l’allarme viene salvato sul telefono e parte quando la rete torna, gli SMS escono comunque. Mappa, chat e foto richiedono una connessione.', '인터넷이 없어도: 알림은 기기에 저장되었다가 네트워크가 돌아오면 전송되고, 문자는 평소대로 나갑니다. 지도·채팅·사진은 연결이 필요합니다.'],
  ['مفيش نت — مش قادر أسجّل استجابتك دلوقتي، جرّب أول ما الشبكة ترجع.', 'No connection — your answer is not saved right now, try again when the network is back.', 'Keine Verbindung — die Antwort wird gerade nicht gespeichert, versuche es später erneut.', 'Nessuna connessione — la risposta non viene salvata ora, riprova quando torna la rete.', '연결 없음 — 지금은 응답을 저장할 수 없습니다. 네트워크가 돌아오면 다시 시도하세요.'],
  ['مفيش نت — الصور محتاجة شبكة، بس الاستدعاء هيتحفظ ويتصعّد أول ما ترجع.', 'No connection — photos need a network, but the alert is saved and goes out once it is back.', 'Keine Verbindung — Fotos brauchen Netz, der Notruf wird aber gespeichert und geht später raus.', 'Nessuna connessione — le foto richiedono rete, ma l’allarme viene salvato e partirà dopo.', '연결 없음 — 사진에는 네트워크가 필요하지만 알림은 저장되어 나중에 전송됩니다.'],
  ['الصور اترفعت واتبعتت مع الاستدعاء', 'The photos uploaded and went with the alert', 'Die Fotos wurden geladen und mitgesendet', 'Le foto sono state caricate e inviate', '사진이 업로드되어 함께 전송되었습니다'],
]
for (const row of DOC_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── دليل الإسعافات الأولية ──────────────────────────────
const AID_ROWS = [
  ['دليل الإسعافات الأولية', 'First-aid guide', 'Erste-Hilfe-Leitfaden', 'Guida di primo soccorso', '응급처치 안내'],
  ['إرشاد أولي سريع — مش بديل عن الإسعاف أو الطبيب. في أي حالة خطيرة اتصل بالإسعاف فورًا.', 'Quick first-aid guidance — not a substitute for an ambulance or a doctor. In any serious case call an ambulance at once.', 'Schnelle Erste-Hilfe-Hinweise — kein Ersatz für Rettungsdienst oder Arzt. In jedem ernsten Fall sofort den Notruf wählen.', 'Indicazioni rapide di primo soccorso — non sostituiscono ambulanza o medico. In ogni caso grave chiama subito i soccorsi.', '빠른 응급처치 안내 — 구급대나 의사를 대신하지 않습니다. 심각한 상황에서는 즉시 신고하세요.'],
  ['اتصل بالطوارئ', 'Call emergency services', 'Notruf wählen', 'Chiama i soccorsi', '구급 신고'],
  ['يعمل من غير نت', 'Works without internet', 'Funktioniert ohne Netz', 'Funziona senza rete', '인터넷 없이 작동'],
  ['الدليل محفوظ جوه التطبيق — بيفتح ويشتغل من غير شبكة.', 'The guide is stored inside the app — it opens and works with no connection.', 'Der Leitfaden liegt in der App — er öffnet und funktioniert ohne Verbindung.', 'La guida è dentro l’app — si apre e funziona senza connessione.', '이 안내는 앱 안에 저장되어 있어 연결 없이도 열립니다.'],
  ['ابحث في الدليل (مثلًا: حرق، نزيف)', 'Search the guide (e.g. burn, bleeding)', 'Leitfaden durchsuchen (z. B. Brandwunde, Blutung)', 'Cerca nella guida (es. ustione, emorragia)', '안내 검색 (예: 화상, 출혈)'],
  ['مفيش نتيجة للبحث', 'Nothing matched', 'Kein Treffer', 'Nessun risultato', '검색 결과 없음'],
  ['افتح الدليل', 'Open the guide', 'Leitfaden öffnen', 'Apri la guida', '안내 열기'],
  ['اضغط على أي عنوان تقرا الخطوات.', 'Tap a title to read the steps.', 'Tippe auf einen Titel, um die Schritte zu lesen.', 'Tocca un titolo per leggere i passi.', '제목을 눌러 단계를 확인하세요.'],

  // ── مواضيع الدليل ──
  ['الفحص قبل الإنعاش (قبل CPR)', 'Check before CPR', 'Prüfung vor der CPR', 'Controllo prima della RCP', '심폐소생술 전 확인'],
  ['أمّن المكان الأول: كهربا، نار، عربيات، غاز — منقذ مصاب مش هينفع ينقذ حد. لو المكان خطر، متدخلش.', 'Secure the scene first: electricity, fire, traffic, gas — an injured rescuer saves no one. If it is dangerous, do not go in.', 'Sichere zuerst die Umgebung: Strom, Feuer, Verkehr, Gas — ein verletzter Helfer rettet niemanden. Ist es gefährlich, geh nicht hinein.', 'Metti in sicurezza la scena: elettricità, fuoco, traffico, gas — un soccorritore ferito non salva nessuno. Se è pericoloso, non entrare.', '먼저 현장을 안전하게: 전기, 불, 차량, 가스 — 다친 구조자는 아무도 구하지 못합니다. 위험하면 들어가지 마세요.'],
  ['نادِ الشخص بصوت عالي وحرّك كتفه: «انت سامعني؟ افتح عينك». لو بيرد → سيبه زي ما هو، اطمنه، واطلب الإسعاف.', 'Shout to them and shake their shoulder: “Can you hear me? Open your eyes.” If they respond → leave them as they are, reassure them and call an ambulance.', 'Sprich laut und schüttle die Schulter: „Hörst du mich? Öffne die Augen.“ Reagiert die Person → so lassen, beruhigen und Notruf.', 'Chiama a voce alta e scuoti la spalla: «Mi senti? Apri gli occhi». Se risponde → lasciala com’è, rassicurala e chiama i soccorsi.', '큰 소리로 부르고 어깨를 흔드세요: “들리세요? 눈을 떠 보세요.” 반응이 있으면 → 그대로 두고 안심시키며 신고하세요.'],
  ['لو مفيش رد: اطلب الإسعاف فورًا (123) وخلّي حد يجيب جهاز الصدمات (AED) لو موجود.', 'No response: call an ambulance at once (123) and have someone fetch an AED if there is one.', 'Keine Reaktion: sofort Notruf (123) und jemanden den Defibrillator (AED) holen lassen, falls vorhanden.', 'Nessuna risposta: chiama subito i soccorsi (123) e fai portare un defibrillatore (DAE) se c’è.', '반응이 없으면 즉시 신고(123)하고, 있으면 누군가 자동심장충격기(AED)를 가져오게 하세요.'],
  ['افتح مجرى الهوا (الراس لورا والذقن لفوق)، وبص على الصدر 10 ثواني: بيطلع وينزل؟ فيه تنفس طبيعي؟', 'Open the airway (head back, chin up) and watch the chest for 10 seconds: is it rising and falling? Is the breathing normal?', 'Atemweg öffnen (Kopf zurück, Kinn hoch) und 10 Sekunden auf den Brustkorb schauen: hebt und senkt er sich? Ist die Atmung normal?', 'Apri le vie aeree (testa indietro, mento su) e guarda il torace per 10 secondi: si alza e si abbassa? Il respiro è normale?', '기도를 확보하고(머리 뒤로, 턱 올림) 가슴을 10초간 보세요: 오르내리나요? 정상 호흡인가요?'],
  ['افحص النبض على الرقبة 10 ثواني بالظبط — مش أكتر. فيه نبض ومش بيتنفس؟ نفسين إنقاذ وكرر.', 'Check the neck pulse for exactly 10 seconds — no longer. Pulse present but not breathing? 2 rescue breaths, repeat.', 'Puls am Hals genau 10 Sekunden prüfen — nicht länger. Puls da, atmet nicht? 2 Atemspenden, wiederholen.', 'Controlla il polso al collo per 10 secondi esatti — non oltre. Polso presente ma non respira? 2 ventilazioni, ripeti.', '목 맥박을 정확히 10초만 확인하세요. 맥박은 있는데 숨을 안 쉬면? 인공호흡 2회를 반복하세요.'],
  ['مفيش تنفس طبيعي ومفيش نبض → ابدأ ضغطات الصدر فورًا من غير أي تأخير.', 'No normal breathing and no pulse → start chest compressions at once, without delay.', 'Keine normale Atmung, kein Puls → sofort mit Herzdruckmassage beginnen.', 'Nessun respiro normale e nessun polso → inizia subito le compressioni.', '정상 호흡도 맥박도 없으면 → 즉시 가슴 압박을 시작하세요.'],

  ['إنعاش القلب والرئة (CPR)', 'CPR (chest compressions)', 'Herzdruckmassage (CPR)', 'Rianimazione (CPR)', '심폐소생술(CPR)'],
  ['نادِ الشخص وحرّك كتفه. لو مفيش أي رد، اطلب الإسعاف فورًا وابدأ.', 'Shout and shake their shoulder. No response — call an ambulance at once and start.', 'Rufe die Person und schüttle die Schulter. Keine Reaktion — sofort Notruf und beginnen.', 'Chiama e scuoti la spalla. Nessuna reazione — chiama subito i soccorsi e inizia.', '소리쳐 부르고 어깨를 흔드세요. 반응이 없으면 즉시 신고하고 시작하세요.'],
  ['ضع كعب يدك في نص الصدر والتانية فوقها، واضغط بقوة 5–6 سم بسرعة 100–120 في الدقيقة.', 'Put the heel of one hand mid-chest, the other on top, press 5–6 cm deep at 100–120 per minute.', 'Handballen auf die Mitte des Brustkorbs, die andere Hand darauf, 5–6 cm tief, 100–120 pro Minute.', 'Tallone di una mano al centro del petto, l’altra sopra, premi 5–6 cm a 100–120 al minuto.', '한 손 손바닥을 가슴 중앙에, 다른 손을 겹쳐 5–6cm 깊이로 분당 100–120회 압박하세요.'],
  ['خلّي ضغطك مستمر من غير توقف لحد ما الإسعاف يوصل أو الشخص يستجيب.', 'Keep pressing without stopping until help arrives or the person responds.', 'Drücke ohne Unterbrechung, bis Hilfe kommt oder die Person reagiert.', 'Continua senza fermarti finché non arriva aiuto o la persona reagisce.', '도움이 오거나 반응할 때까지 멈추지 말고 압박하세요.'],
  ['لو متدرب: 30 ضغطة وبعدها نفسين إنقاذ، وكرر. لو مش متدرب: ضغط مستمر بس.', 'Trained: 30 compressions then 2 rescue breaths, repeat. Untrained: compressions only.', 'Ausgebildet: 30 Kompressionen, 2 Atemspenden, wiederholen. Ungeübt: nur Kompressionen.', 'Addestrato: 30 compressioni e 2 ventilazioni, ripeti. Non addestrato: solo compressioni.', '교육을 받았다면 30회 압박 후 인공호흡 2회를 반복하세요. 아니라면 압박만 하세요.'],

  ['الأزمة القلبية (جلطة القلب)', 'Heart attack', 'Herzinfarkt', 'Infarto cardiaco', '심근경색(심장마비)'],
  ['العلامات: ألم ضاغط في نص الصدر زي حجر، بيمتد للكتف الشمال أو الفك أو الظهر، مع عرق بارد ونهجان وغثيان. الستات وكبار السن ممكن يجيلهم نهجان أو غثيان من غير ألم قوي.', 'Signs: a crushing pain mid-chest like a weight, spreading to the left shoulder, jaw or back, with cold sweat, breathlessness and nausea. Women and older people may feel only breathlessness or nausea without strong pain.', 'Zeichen: drückender Schmerz in der Brustmitte wie ein Stein, ausstrahlend in linke Schulter, Kiefer oder Rücken, mit kaltem Schweiß, Atemnot und Übelkeit. Frauen und Ältere spüren oft nur Atemnot oder Übelkeit.', 'Segni: dolore oppressivo al centro del petto come un peso, che si irradia a spalla sinistra, mandibola o schiena, con sudore freddo, fiato corto e nausea. Donne e anziani possono avere solo fiato corto o nausea.', '증상: 가슴 중앙을 짓누르는 통증이 왼쪽 어깨·턱·등으로 퍼지고 식은땀·호흡곤란·메스꺼움이 동반됩니다. 여성과 고령자는 심한 통증 없이 호흡곤란이나 메스꺼움만 있을 수 있습니다.'],
  ['اتصل بالإسعاف 123 فورًا وانت عنده — متستناش الألم يخف، ومتشجعهوش يسوق بنفسه.', 'Call 123 at once and stay with them — do not wait for the pain to pass, and do not let them drive themselves.', 'Sofort 123 anrufen und bleiben — nicht warten, bis der Schmerz nachlässt, und nicht selbst fahren lassen.', 'Chiama subito il 123 e resta accanto — non aspettare che il dolore passi e non farlo guidare.', '즉시 123에 신고하고 곁에 있으세요 — 통증이 가라앉기를 기다리지 말고, 스스로 운전하게 두지 마세요.'],
  ['خلّيه قاعد مستند في نص جلسته، فكّ الهدوم الضيقة، وممنوع يمشي أو يطلع سلم أو يبذل مجهود.', 'Sit them up, supported, loosen tight clothing, and no walking, stairs or effort.', 'Aufrecht sitzen lassen, enge Kleidung öffnen, kein Gehen, keine Treppen, keine Anstrengung.', 'Fallo sedere appoggiato, allenta i vestiti stretti: niente camminare, scale o sforzi.', '기대어 앉히고 꽉 끼는 옷을 풀어 주세요. 걷기·계단·힘쓰기는 금지입니다.'],
  ['لو عنده أسبرين ومفيش حساسية ولا نزيف ولا قرحة معروفة: خليه يمضغ قرص 300 مجم. لو الإسعاف قال غير كده، اتبع كلامهم.', 'If they have aspirin and no allergy, bleeding or known ulcer: have them chew a 300 mg tablet. If the ambulance crew says otherwise, follow them.', 'Bei Aspirin ohne Allergie, Blutung oder bekanntes Magengeschwür: 300-mg-Tablette kauen lassen. Sagt der Rettungsdienst etwas anderes, gilt das.', 'Se ha aspirina e non ci sono allergie, emorragie o ulcere note: fagli masticare una compressa da 300 mg. Se i soccorsi dicono altro, segui loro.', '알레르기·출혈·위궤양이 없고 아스피린이 있으면 300mg 한 알을 씹게 하세요. 구급대가 다르게 말하면 그 지시를 따르세요.'],
  ['لو فقد الوعي وبيتنفس طبيعي: نيّمه على جنبه. لو مفيش تنفس طبيعي أو نبض: ابدأ إنعاش فورًا.', 'If they pass out but breathe normally: turn them on their side. No normal breathing or pulse: start CPR at once.', 'Bewusstlos, atmet normal: auf die Seite drehen. Keine normale Atmung, kein Puls: sofort CPR.', 'Se sviene ma respira normale: mettila su un fianco. Nessun respiro normale o polso: subito la RCP.', '의식을 잃었지만 정상 호흡이면 옆으로 눕히세요. 정상 호흡이나 맥박이 없으면 즉시 심폐소생술을 시작하세요.'],
  ['الوقت هو عضلة القلب — كل دقيقة تأخير معناها ضرر دائم. متسيبش الشخص لوحده لحظة.', 'Time is heart muscle — every minute of delay means permanent damage. Do not leave them alone for a moment.', 'Zeit ist Herzmuskel — jede Minute Verzögerung bedeutet bleibenden Schaden. Lass die Person keine Sekunde allein.', 'Il tempo è muscolo cardiaco — ogni minuto di ritardo è danno permanente. Non lasciarla sola un istante.', '시간이 곧 심장 근육입니다 — 1분 지연은 영구 손상을 뜻합니다. 잠시도 혼자 두지 마세요.'],

  ['نوبة السكر (انخفاض السكر)', 'Low blood sugar (hypoglycaemia)', 'Unterzuckerung', 'Ipoglicemia (zucchero basso)', '저혈당'],
  ['العلامات: رعشة، عرق بارد، جوع مفاجئ، دوخة، تشوش أو كلام متلخبط، وسرعة ضربات القلب. لو عنده سكري ومش طبيعي — فكّر في السكر الأول.', 'Signs: shaking, cold sweat, sudden hunger, dizziness, confusion or slurred speech, fast heartbeat. If they are diabetic and not themselves — think blood sugar first.', 'Zeichen: Zittern, kalter Schweiß, plötzlicher Hunger, Schwindel, Verwirrtheit oder verwaschene Sprache, schneller Puls. Ist die Person Diabetiker und „nicht sie selbst“ — zuerst an den Zucker denken.', 'Segni: tremori, sudore freddo, fame improvvisa, capogiri, confusione o parole impastate, battito veloce. Se è diabetico e “non è in sé” — pensa prima allo zucchero.', '증상: 떨림, 식은땀, 갑작스러운 배고픔, 어지럼, 혼동이나 어눌한 말, 빠른 맥박. 당뇨가 있고 평소와 다르면 — 먼저 혈당을 의심하세요.'],
  ['لو واعي وبيقدر يبلع: اديله سكر سريع — نص كوباية عصير أو مشروب غازي عادي، أو 3 ملاعق سكر في مية، أو أقراص جلوكوز. مشروب دايت ما ينفعش.', 'If awake and able to swallow: give fast sugar — half a glass of juice or regular soda, 3 spoons of sugar in water, or glucose tablets. Diet drinks do not work.', 'Wach und schluckfähig: schnellen Zucker geben — ein halbes Glas Saft oder normale Limonade, 3 Löffel Zucker in Wasser oder Glukosetabletten. Light-Getränke helfen nicht.', 'Sveglio e capace di deglutire: dai zucchero rapido — mezzo bicchiere di succo o bibita normale, 3 cucchiai di zucchero in acqua o compresse di glucosio. Le bibite light non servono.', '의식이 있고 삼킬 수 있으면 빠른 당분을 주세요 — 주스나 일반 탄산음료 반 컵, 물에 설탕 3스푼, 또는 포도당 정. 다이어트 음료는 효과 없습니다.'],
  ['استنى 15 دقيقة وافحصه تاني. لسه مش متحسن؟ كرر نفس الكمية. بقى كويس؟ اديله نشويات (عيش أو بسكويت) عشان ما ينزلش تاني.', 'Wait 15 minutes and check again. Still no better? Repeat the same amount. Better? Give starchy food (bread or biscuits) so it does not drop again.', '15 Minuten warten und erneut prüfen. Noch nicht besser? Gleiche Menge wiederholen. Besser? Kohlenhydrate geben (Brot, Kekse), damit es nicht wieder fällt.', 'Aspetta 15 minuti e controlla di nuovo. Ancora male? Ripeti la stessa dose. Meglio? Dai carboidrati (pane o biscotti) per evitare un nuovo calo.', '15분 기다린 뒤 다시 확인하세요. 여전히 나쁘면 같은 양을 반복하고, 좋아지면 다시 떨어지지 않도록 탄수화물(빵·비스킷)을 주세요.'],
  ['لو مش قادر يبلع أو فاقد الوعي: ممنوع تحط أي حاجة في بقه — ممكن يشرق. نيّمه على جنبه واتصل بالإسعاف فورًا.', 'If they cannot swallow or are unconscious: put nothing in the mouth — they may choke. Turn them on their side and call an ambulance at once.', 'Kann nicht schlucken oder bewusstlos: nichts in den Mund geben — Erstickungsgefahr. Auf die Seite drehen und sofort Notruf.', 'Se non riesce a deglutire o è incosciente: nulla in bocca — rischio di soffocamento. Mettilo su un fianco e chiama subito i soccorsi.', '삼키지 못하거나 의식이 없으면 입에 아무것도 넣지 마세요 — 질식 위험이 있습니다. 옆으로 눕히고 즉시 신고하세요.'],
  ['ممنوع إنسولين أو أقراص السكر في نوبة الانخفاض — دي بتزوّدها سوءًا. الأنسولين للحالة المرتفعة بس.', 'Never give insulin or diabetes tablets during a low — they make it worse. Insulin is for high sugar only.', 'Bei Unterzucker nie Insulin oder Tabletten geben — das verschlimmert es. Insulin ist nur für hohe Werte.', 'Mai insulina o compresse durante un calo — peggiorano la situazione. L’insulina serve solo per lo zucchero alto.', '저혈당에는 인슐린이나 당뇨약을 주지 마세요 — 더 나빠집니다. 인슐린은 고혈당에만 씁니다.'],
  ['الارتفاع الشديد: عطش شديد، بول كتير، نفس بريحة أسيتون، تنفس سريع — اديله مية لو واعي واتصل بالإسعاف فورًا.', 'Very high sugar: intense thirst, lots of urine, acetone-smelling breath, fast breathing — give water if awake and call an ambulance at once.', 'Sehr hoher Zucker: starker Durst, viel Urin, Aceton-Geruch im Atem, schnelle Atmung — bei Bewusstsein Wasser geben und sofort Notruf.', 'Zucchero molto alto: sete intensa, molta urina, alito con odore di acetone, respiro veloce — dai acqua se è sveglio e chiama subito i soccorsi.', '매우 높은 혈당: 심한 갈증, 잦은 소변, 아세톤 냄새 나는 호흡, 빠른 호흡 — 의식이 있으면 물을 주고 즉시 신고하세요.'],

  ['نزيف شديد', 'Severe bleeding', 'Starke Blutung', 'Emorragia grave', '심한 출혈'],
  ['اضغط على الجرح بقماشة نظيفة بضغط قوي ومستمر.', 'Press a clean cloth on the wound, firmly and steadily.', 'Drücke ein sauberes Tuch fest und dauerhaft auf die Wunde.', 'Premi un panno pulito sulla ferita, con forza e continuità.', '깨끗한 천으로 상처를 강하게 계속 눌러 주세요.'],
  ['ارفع الجزء المصاب فوق مستوى القلب لو ممكن.', 'Raise the injured part above heart level if you can.', 'Hebe die verletzte Stelle möglichst über Herzhöhe.', 'Solleva la parte ferita sopra il livello del cuore, se puoi.', '가능하면 다친 부위를 심장보다 높이 올리세요.'],
  ['ما تشيلش القماشة المشبعة — حط قماشة تانية فوقها.', 'Do not remove a soaked cloth — put another one on top.', 'Nasses Tuch nicht entfernen — ein weiteres darüber legen.', 'Non togliere il panno imbevuto — mettine un altro sopra.', '젖은 천은 떼지 말고 그 위에 새 천을 덮으세요.'],
  ['لو النزيف مش واقف، اضغط بقوة أكتر واطلب الإسعاف فورًا.', 'If it will not stop, press harder and call an ambulance at once.', 'Blutet es weiter, fester drücken und sofort Notruf.', 'Se non si ferma, premi più forte e chiama subito i soccorsi.', '멈추지 않으면 더 강하게 누르고 즉시 신고하세요.'],

  ['الاختناق', 'Choking', 'Verschlucken', 'Soffocamento', '기도 폐쇄'],
  ['لو مش قادر يتكلم ولا يتنفس، ابدأ فورًا: 5 ضربات على الظهر بين الكتفين بيد مفتوحة.', 'If they cannot speak or breathe, start at once: 5 back blows between the shoulder blades with an open hand.', 'Kann die Person nicht sprechen oder atmen: sofort 5 Schläge mit offener Hand zwischen die Schulterblätter.', 'Se non parla né respira, inizia subito: 5 colpi con mano aperta tra le scapole.', '말하거나 숨 쉬지 못하면 즉시 시작하세요: 편 손으로 등 위쪽을 5회 두드립니다.'],
  ['لو ما نفعش: 5 ضغطات على البطن فوق السرة (مناورة هيمليك).', 'If that fails: 5 abdominal thrusts just above the navel (Heimlich).', 'Wenn das nicht hilft: 5 Bauchstöße über dem Nabel (Heimlich).', 'Se non basta: 5 compressioni addominali sopra l’ombelico (Heimlich).', '효과가 없으면: 배꼽 위를 5회 압박합니다(하임리히법).'],
  ['بدّل بين الضربات والضغطات لحد ما الجسم الغريب يخرج.', 'Alternate back blows and thrusts until the object comes out.', 'Wechsle Schläge und Stöße, bis der Fremdkörper herauskommt.', 'Alterna colpi e compressioni finché l’oggetto non esce.', '이물질이 나올 때까지 등 두드리기와 압박을 번갈아 하세요.'],
  ['لو فقد الوعي، ابدأ إنعاش واطلب الإسعاف فورًا.', 'If they pass out, start CPR and call an ambulance at once.', 'Bei Bewusstlosigkeit sofort mit CPR beginnen und Notruf.', 'Se perde i sensi, inizia la rianimazione e chiama subito i soccorsi.', '의식을 잃으면 심폐소생술을 시작하고 즉시 신고하세요.'],

  ['الحروق', 'Burns', 'Verbrennungen', 'Ustioni', '화상'],
  ['برّد الحرق بماء جاري فاتر 10–20 دقيقة. ماء مثلج أو تلج ممنوع.', 'Cool the burn under gentle running water for 10–20 minutes. No ice or ice water.', 'Kühle die Verbrennung 10–20 Minuten mit handwarmem fließendem Wasser. Kein Eis, kein Eiswasser.', 'Raffredda la ustione con acqua corrente tiepida per 10–20 minuti. Niente ghiaccio.', '미지근한 흐르는 물로 10–20분 식히세요. 얼음은 금지입니다.'],
  ['شيل الساعة والدبل والهدوم الضيقة قبل التورم — إلا لو لازقة في الجلد.', 'Remove watch, rings and tight clothes before swelling — unless stuck to the skin.', 'Uhr, Ringe und enge Kleidung vor der Schwellung entfernen — außer sie kleben an der Haut.', 'Togli orologio, anelli e vestiti stretti prima del gonfiore — se non sono attaccati alla pelle.', '부기가 오르기 전에 시계·반지·꽉 끼는 옷을 벗기세요. 피부에 붙어 있으면 그대로 둡니다.'],
  ['غطّي بضماد نظيف غير لاصق. ممنوع معجون أو زيت أو قطن مباشر.', 'Cover with a clean non-stick dressing. No toothpaste, oil or loose cotton.', 'Mit sauberem, nicht klebendem Verband abdecken. Keine Zahnpasta, kein Öl, keine lose Watte.', 'Copri con una garza pulita che non si attacca. Niente dentifricio, olio o cotone a contatto.', '깨끗한 비접착 거즈로 덮으세요. 치약·기름·솜을 직접 대지 마세요.'],
  ['حرق كبير أو في الوجه أو اليد أو المفاصل، أو حرق كهربائي → إسعاف فورًا.', 'A large burn, or one on the face, hand or joints, or an electrical burn → ambulance at once.', 'Große Verbrennung oder im Gesicht, an Hand oder Gelenken, oder Stromverbrennung → sofort Notruf.', 'Ustione estesa o a viso, mani, articolazioni, o elettrica → subito i soccorsi.', '넓은 화상, 얼굴·손·관절 화상, 전기 화상 → 즉시 신고하세요.'],

  ['فقدان الوعي', 'Unconscious but breathing', 'Bewusstlos, atmet', 'Incosciente ma respira', '의식 없음(호흡 있음)'],
  ['اتأكد إن المكان آمن ونادِ الشخص — لو مفيش رد اطلب الإسعاف.', 'Make sure the place is safe, then call out to them — no response: call an ambulance.', 'Prüfe, ob der Ort sicher ist, und sprich die Person an — keine Reaktion: Notruf.', 'Verifica che il luogo sia sicuro e chiama la persona — nessuna risposta: chiama i soccorsi.', '주변이 안전한지 확인하고 불러 보세요 — 반응이 없으면 신고하세요.'],
  ['نيّمه على ظهره وارفع رجليه 30 سم.', 'Lay them on their back and raise the legs about 30 cm.', 'Auf den Rücken legen und die Beine etwa 30 cm hochlegen.', 'Mettila supina e solleva le gambe di circa 30 cm.', '등을 대고 눕혀 다리를 30cm 정도 올리세요.'],
  ['فكّ الحزام والأزرار ودفّي جسمه، ولفّه على جنبه لو بدأ يستفرغ.', 'Loosen belt and buttons, keep them warm, and turn them on their side if they vomit.', 'Gürtel und Knöpfe öffnen, warm halten, bei Erbrechen auf die Seite drehen.', 'Allenta cintura e bottoni, tienila al caldo e girala su un fianco se vomita.', '벨트와 단추를 풀고 따뜻하게 해 주며, 구토하면 옆으로 돌려 눕히세요.'],
  ['اللي نايمه ومش بيتنفسش طبيعي: ابدأ إنعاش على طول.', 'If their breathing is not normal, start CPR immediately.', 'Atmet die Person nicht normal: sofort mit CPR beginnen.', 'Se il respiro non è normale: inizia subito la rianimazione.', '호흡이 정상적이지 않으면 즉시 심폐소생술을 시작하세요.'],

  ['التشنجات (الصرع)', 'Seizures', 'Krampfanfälle', 'Crisi epilettiche', '경련(간질)'],
  ['ابعد أي حاجة صلبة أو ساخنة عن الشخص، وحط حاجة ناعمة تحت رأسه.', 'Move hard or hot objects away and put something soft under the head.', 'Harte oder heiße Gegenstände wegräumen und etwas Weiches unter den Kopf legen.', 'Allontana oggetti duri o caldi e metti qualcosa di morbido sotto la testa.', '단단하거나 뜨거운 물건을 치우고 머리 아래에 부드러운 것을 받치세요.'],
  ['ممنوع تحاول تفتح فمه أو تحط أي حاجة فيه.', 'Never force the mouth open or put anything in it.', 'Niemals den Mund öffnen oder etwas hineinstecken.', 'Non aprire mai la bocca né metterci nulla.', '입을 억지로 벌리거나 무엇도 넣지 마세요.'],
  ['بعد ما التشنج يخلص، لفّه على جنبه وخلّيه مرتاح.', 'Once it stops, turn them on their side and let them rest.', 'Nach dem Anfall auf die Seite drehen und ausruhen lassen.', 'Quando finisce, girala su un fianco e lasciala riposare.', '경련이 멈추면 옆으로 돌려 눕히고 안정시키세요.'],
  ['تشنج أطول من 5 دقايق، أو متكرر، أو ما رجعش لوعيه → إسعاف فورًا.', 'A seizure over 5 minutes, repeated seizures, or no return to consciousness → ambulance at once.', 'Anfall über 5 Minuten, wiederholt, oder kein Erwachen → sofort Notruf.', 'Crisi oltre 5 minuti, ripetute, o senza ripresa di coscienza → subito i soccorsi.', '5분 이상 지속, 반복, 또는 의식이 돌아오지 않음 → 즉시 신고하세요.'],

  ['الكسور', 'Fractures', 'Knochenbrüche', 'Fratture', '골절'],
  ['ثبّت الجزء المصاب زي ما هو — ممنوع تحاول ترجّعه لمكانه.', 'Keep the injured part as it is — never try to push it back into place.', 'Verletzten Teil so lassen — niemals zurückdrücken.', 'Lascia la parte colpita com’è — non rimetterla a posto.', '다친 부위를 그대로 고정하세요 — 되돌려 넣으려 하지 마세요.'],
  ['حط كمادة باردة (في قماشة) 15–20 دقيقة عشان الورم.', 'Apply a cold pack (wrapped in cloth) for 15–20 minutes to limit swelling.', 'Kalte Kompresse (in Stoff) 15–20 Minuten gegen die Schwellung.', 'Applica del freddo (avvolto in un panno) per 15–20 minuti contro il gonfiore.', '부기를 줄이려면 천에 싼 냉찜질을 15–20분 하세요.'],
  ['اعمل دعامة بأي حاجة مستقيمة واربطها فوق وتحت الكسر من غير ما تشد.', 'Splint it with anything straight, tied above and below the break without pulling tight.', 'Mit etwas Geradem schienen, ober- und unterhalb fixieren, nicht zu fest.', 'Stecca con qualcosa di dritto, legata sopra e sotto senza stringere.', '곧은 것으로 부목을 대고 골절 위아래를 너무 조이지 않게 묶으세요.'],
  ['كسر مفتوح أو جرح: غطّي الجرح بضماد نظيف واطلب الإسعاف.', 'Open fracture or wound: cover with a clean dressing and call an ambulance.', 'Offener Bruch oder Wunde: mit sauberem Verband abdecken und Notruf.', 'Frattura aperta o ferita: copri con garza pulita e chiama i soccorsi.', '개방성 골절이나 상처: 깨끗한 거즈로 덮고 신고하세요.'],

  ['لسعة عقرب أو ثعبان', 'Scorpion or snake bite', 'Skorpion- oder Schlangenbiss', 'Puntura di scorpione o morso di serpente', '전갈·뱀 물림'],
  ['خلّي المصاب ساكن وثبّت الطرف المصاب في مستوى القلب.', 'Keep the person still and hold the bitten limb at heart level.', 'Die Person ruhig halten, die betroffene Gliedmaße auf Herzhöhe.', 'Tieni la persona ferma e l’arto colpito all’altezza del cuore.', '환자를 움직이지 않게 하고 물린 부위를 심장 높이로 유지하세요.'],
  ['شيل الحلق والدبل والهدوم الضيقة.', 'Remove rings, bracelets and tight clothing.', 'Ringe, Armreifen und enge Kleidung entfernen.', 'Togli anelli, bracciali e vestiti stretti.', '반지·팔찌·꽉 끼는 옷을 벗기세요.'],
  ['ممنوع تشفط السم أو تقطع مكان اللسعة أو تربط رباط ضاغط.', 'Never suck out the venom, cut the bite, or apply a tight tourniquet.', 'Kein Aussaugen, kein Aufschneiden, kein festes Abbinden.', 'Non succhiare il veleno, non incidere, non usare lacci stretti.', '독을 빨아내거나 절개하거나 강하게 묶지 마세요.'],
  ['اطلب الإسعاف فورًا، وصوّر الحشرة من بعيد لو تقدر.', 'Call an ambulance at once, and photograph the creature from a distance if you can.', 'Sofort Notruf, und das Tier möglichst aus der Ferne fotografieren.', 'Chiama subito i soccorsi e fotografa l’animale da lontano se puoi.', '즉시 신고하고, 가능하면 그 동물을 멀리서 촬영하세요.'],
]
for (const row of AID_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── قسم الإسعاف النفسي الأولي ────────────────────────────────────
const PSYCH_ROWS = [
  ['قسم الإسعاف النفسي الأولي', 'Psychological first aid', 'Psychische Erste Hilfe', 'Primo soccorso psicologico', '심리적 응급처치'],
  ['الكلام اللي يتقال واللي ما يتقالش — وإزاي تحمي نفسك.', 'What to say and what never to say — and how to protect yourself.', 'Was man sagt und was nie — und wie du dich schützt.', 'Cosa dire e cosa non dire — e come proteggerti.', '해야 할 말과 하지 말아야 할 말 — 그리고 자신을 지키는 법.'],
  ['الإسعاف النفسي الأولي جزء من الإسعافات الأولية: مش جلسة علاج، لكنه بيفرق جدًا في أول دقايق. الهدف إن الشخص يحس بالأمان، يهدّي جسمه، ويوصل لمساعدة حقيقية — وإنت كمان تحمي نفسك وانت بتساعد.', 'Psychological first aid belongs to first aid: not a therapy session, but it makes a huge difference in the first minutes. The aim is for the person to feel safe, settle their body and reach real help — and for you to protect yourself while helping.', 'Psychische Erste Hilfe gehört zur Ersten Hilfe: keine Therapiesitzung, aber in den ersten Minuten entscheidend. Ziel: Die Person soll sich sicher fühlen, zur Ruhe kommen und echte Hilfe bekommen — und du schützt dich dabei selbst.', 'Il primo soccorso psicologico è parte del soccorso: non è una seduta terapeutica, ma nei primi minuti fa la differenza. Obiettivo: la persona si sente al sicuro, il corpo si calma, arriva aiuto vero — e tu ti proteggi mentre aiuti.', '심리적 응급처치는 응급처치의 일부입니다. 상담이 아니라 첫 몇 분의 차이를 만드는 일입니다. 목표는 그 사람이 안전함을 느끼고 몸이 진정되어 실제 도움에 닿게 하는 것 — 그리고 돕는 동안 자신을 지키는 것입니다.'],
  ['الإسعاف النفسي الأولي في المواقف الخطرة', 'Psychological first aid in dangerous situations', 'Psychische Erste Hilfe in Gefahrenlagen', 'Primo soccorso psicologico nelle situazioni critiche', '위험 상황에서의 심리적 응급처치'],
  ['الإسعاف النفسي الأولي — مش بديل عن مختص. لو الأثر استمر أكتر من أسبوعين اطلب مساعدة مختص.', 'Psychological first aid — not a substitute for a professional. If the effect lasts more than two weeks, seek professional help.', 'Psychische Erste Hilfe — kein Ersatz für Fachleute. Hält die Belastung über zwei Wochen an, suche professionelle Hilfe.', 'Primo soccorso psicologico — non sostituisce uno specialista. Se l’effetto dura più di due settimane, chiedi aiuto professionale.', '심리적 응급처치 — 전문가를 대신하지 않습니다. 영향이 2주 이상 지속되면 전문가 도움을 받으세요.'],
  ['اضغط على أي قسم تقرا التفاصيل.', 'Tap any section to read the details.', 'Tippe auf einen Abschnitt für Details.', 'Tocca una sezione per i dettagli.', '항목을 눌러 자세히 보세요.'],
  ['إرشاد أولي للتوعية — مش بديل عن مختص نفسي أو طبيب. في أي خطر على النفس اتصل بالطوارئ فورًا.', 'Awareness guidance — not a substitute for a mental-health professional or a doctor. In any risk to life, call the emergency services at once.', 'Hinweise zur Aufklärung — kein Ersatz für Psychotherapie oder Arzt. Bei Gefahr für Leben sofort Notruf.', 'Indicazioni informative — non sostituiscono uno specialista o un medico. In caso di rischio per la vita chiama subito i soccorsi.', '안내용 정보 — 정신건강 전문가나 의사를 대신하지 않습니다. 생명 위험이 있으면 즉시 신고하세요.'],

  ['الكلام اللي يتقال', 'What to say', 'Was man sagt', 'Cosa dire', '해야 할 말'],
  ['«أنا معاك، وهفضل معاك لحد ما الإسعاف يوصل» — الجملة دي لوحدها بتهدّي أكتر من أي حاجة تانية.', '“I’m with you, and I’ll stay until the ambulance arrives” — that line alone calms more than anything else.', '„Ich bin bei dir und bleibe, bis der Rettungsdienst kommt“ — dieser Satz allein beruhigt mehr als alles andere.', '«Sono con te e resto finché non arriva l’ambulanza» — questa frase da sola calma più di ogni altra cosa.', '“저는 당신과 함께 있고, 구급차가 올 때까지 떠나지 않겠습니다” — 이 한마디가 무엇보다 안심시킵니다.'],
  ['«انت في مكان آمن دلوقتي» — قولّها بس لو ده حقيقي فعلًا.', '“You’re in a safe place now” — say it only if it is actually true.', '„Du bist jetzt an einem sicheren Ort“ — nur sagen, wenn es wirklich stimmt.', '«Ora sei in un posto sicuro» — dillo solo se è davvero vero.', '“지금은 안전한 곳에 있습니다” — 정말 그럴 때만 말하세요.'],
  ['قولّه اسمه واستخدمه: «يا محمد، أنا سامعك» — الاسم بيرجّع الإحساس بالهوية والسيطرة.', 'Use their name: “Mohamed, I hear you” — a name restores identity and control.', 'Nenne den Namen: „Mohamed, ich höre dich“ — der Name gibt Identität und Kontrolle zurück.', 'Usa il suo nome: «Mohamed, ti ascolto» — il nome restituisce identità e controllo.', '이름을 불러 주세요: “모하메드 님, 듣고 있습니다” — 이름은 정체감과 통제감을 되찾아 줍니다.'],
  ['اشرح اللي بتعمله قبل ما تعمله: «هحط إيدي على كتفك»، «هشيلك من الأرض» — مفيش لمس مفاجئ.', 'Say what you are about to do before you do it: “I’ll put my hand on your shoulder”, “I’m lifting you” — no sudden touch.', 'Sage vorher, was du tust: „Ich lege meine Hand auf deine Schulter“, „Ich hebe dich hoch“ — keine plötzliche Berührung.', 'Di’ cosa stai per fare prima di farlo: «Ti metto una mano sulla spalla», «Ti sollevo» — nessun contatto improvviso.', '하기 전에 말하세요: “어깨에 손을 얹겠습니다”, “들어 올리겠습니다” — 갑작스러운 접촉은 금지입니다.'],
  ['«اللي أنت حاسه طبيعي بعد اللي حصل» — طمأنة من غير كدب.', '“What you’re feeling is normal after what happened” — reassurance without lying.', '„Was du fühlst, ist nach dem, was passiert ist, normal“ — beruhigen, ohne zu lügen.', '«Quello che provi è normale dopo quello che è successo» — rassicurare senza mentire.', '“지금 느끼는 건 일어난 일 뒤에 당연한 반응입니다” — 거짓 없이 안심시키기.'],
  ['سؤال واحد بسيط: «بتحس بإيه؟» أو «عايز مية؟» — والاختيارات الصغيرة بترجّعله التحكم.', 'One simple question: “How do you feel?” or “Would you like water?” — small choices give control back.', 'Eine einfache Frage: „Wie fühlst du dich?“ oder „Möchtest du Wasser?“ — kleine Entscheidungen geben Kontrolle zurück.', 'Una domanda semplice: «Come ti senti?» o «Vuoi dell’acqua?» — le piccole scelte restituiscono controllo.', '간단한 질문 하나: “어떠세요?” 또는 “물 드릴까요?” — 작은 선택이 통제감을 되돌립니다.'],
  ['«لو عايز تحكي أنا سامع، ولو مش عايز ده برضه تمام» — سيبله هو القرار.', '“If you want to talk I’m listening, and if not that’s fine too” — leave the choice to them.', '„Wenn du reden willst, höre ich zu — und wenn nicht, ist das auch gut“ — die Wahl bleibt bei der Person.', '«Se vuoi parlare ti ascolto, e se non vuoi va bene lo stesso» — lascia decidere a lui.', '“말하고 싶으면 듣겠습니다. 원치 않으면 그래도 괜찮습니다” — 결정은 그 사람 몫입니다.'],
  ['للتنفس: «خد نفس معايا: شهيق 4، حبس 2، زفير 6» — الزفير الأطول بيرجّع التنفس لطبيعته.', 'For breathing: “Breathe with me: in 4, hold 2, out 6” — the longer exhale settles breathing.', 'Für die Atmung: „Atme mit: ein 4, halten 2, aus 6“ — das längere Ausatmen beruhigt.', 'Per il respiro: «Respira con me: inspira 4, trattieni 2, espira 6» — l’espirazione lunga calma.', '호흡: “저와 함께 숨 쉬세요: 들이쉬기 4, 멈춤 2, 내쉬기 6” — 긴 날숨이 호흡을 안정시킵니다.'],
  ['قبل أي حاجة مؤلمة: «هيوجع شوية، وقولّي لو زاد» — صدق عن اللي جاي.', 'Before anything painful: “This will hurt a little — tell me if it gets worse” — honest about what comes.', 'Vor allem Schmerzhaften: „Das tut etwas weh — sag es, wenn es stärker wird“ — ehrlich über das, was kommt.', 'Prima di qualcosa di doloroso: «Farà un po’ male, dimmi se peggiora» — onestà su ciò che arriva.', '아픈 처치 전: “조금 아플 겁니다, 더 심해지면 말해 주세요” — 앞으로 일어날 일을 솔직하게.'],

  ['الكلام اللي ما يتقالش', 'What never to say', 'Was man nie sagt', 'Cosa non dire mai', '절대 하지 말아야 할 말'],
  ['«متخافش» و«مافيش حاجة» — نفي الخوف بيزوده. أحسن: «أنا فاهم إنك خايف، وأنا معاك».', '“Don’t be scared” and “nothing’s wrong” — denying fear increases it. Better: “I know you’re scared, I’m here.”', '„Hab keine Angst“ und „nichts ist passiert“ — Leugnen verstärkt die Angst. Besser: „Ich verstehe, dass du Angst hast, ich bin da.“', '«Non avere paura» e «non è niente» — negare la paura la aumenta. Meglio: «Capisco che hai paura, sono qui».', '“무서워하지 마”, “아무것도 아니야” — 두려움을 부정하면 커집니다. “무서운 거 알아요, 제가 있어요”가 낫습니다.'],
  ['«غيرك أسوأ منك» و«الحمد لله على كل حال» — بيحسّسه إنه مش من حقه يتعب.', '“Others have it worse” and “be grateful anyway” — it tells them they have no right to feel bad.', '„Anderen geht es schlechter“ und „sei einfach dankbar“ — das sagt: Du darfst dich nicht schlecht fühlen.', '«C’è chi sta peggio» e «ringrazia comunque» — gli dice che non ha diritto a stare male.', '“다른 사람은 더 심해”, “그래도 감사하자” — 힘들어할 권리가 없다고 말하는 셈입니다.'],
  ['«ليه عملت كده؟» و«انت السبب» — لوم في لحظة صدمة بيكسر الشخص.', '“Why did you do that?” and “it’s your fault” — blame in a moment of shock breaks a person.', '„Warum hast du das gemacht?“ und „du bist schuld“ — Vorwürfe im Schock brechen einen Menschen.', '«Perché l’hai fatto?» e «è colpa tua» — la colpa in un momento di shock spezza la persona.', '“왜 그랬어요?”, “당신 탓이에요” — 충격 순간의 비난은 사람을 무너뜨립니다.'],
  ['«اهدى!» و«اتكلم صح» — أمر بالهدوء بيزوّد التوتر، مش بيقلله.', '“Calm down!” and “speak properly” — ordering calm raises tension, not lowers it.', '„Beruhige dich!“ und „sprich richtig“ — ein Beruhigungsbefehl erhöht den Stress.', '«Calmati!» e «parla bene» — ordinare la calma aumenta la tensione.', '“진정해!”, “말 똑바로 해” — 진정하라는 명령은 긴장을 높입니다.'],
  ['الاستجواب: أسئلة كتير وتفاصيل عن اللي حصل — بيعيد المشهد في دماغه تاني.', 'Interrogating: too many questions and details about what happened replays the scene in their head.', 'Verhör: zu viele Fragen und Details wiederholen die Szene im Kopf.', 'Interrogare: troppe domande e dettagli fanno rivivere la scena nella testa.', '심문하듯 묻기: 질문과 세부 내용이 많으면 그 장면이 머릿속에 재생됩니다.'],
  ['الوعود الكاذبة: «مفيش حد هيموت»، «الإسعاف هيجي في دقيقة» — قول الحقيقة المطمّنة: «اتصلنا بيهم وبيجهزوا».', 'False promises: “nobody will die”, “the ambulance will be here in a minute” — say the reassuring truth: “we called them, they’re on the way”.', 'Falsche Versprechen: „niemand stirbt“, „der Rettungswagen ist in einer Minute da“ — sag die beruhigende Wahrheit: „Wir haben angerufen, sie sind unterwegs.“', 'Promesse false: «nessuno morirà», «l’ambulanza arriva in un minuto» — di’ la verità rassicurante: «li abbiamo chiamati, stanno arrivando».', '거짓 약속: “아무도 안 죽어요”, “구급차가 1분이면 와요” — 안심되는 사실을 말하세요: “신고했고 오고 있습니다”.'],
  ['«انت بخير» وانت شايف إنه مش بخير — ولو سأل «أنا هموت؟» ما تكدبش: «الإسعاف جاي، وأنا هعمل اللي أقدر عليه».', '“You’re fine” when you can see they are not — and if they ask “am I dying?” do not lie: “the ambulance is coming and I’ll do everything I can.”', '„Dir geht es gut“, obwohl es nicht so ist — und auf „Sterbe ich?“ nicht lügen: „Der Rettungsdienst kommt und ich tue, was ich kann.“', '«Stai bene» quando vedi che non è così — e se chiede «sto morendo?» non mentire: «arrivano i soccorsi e farò il possibile».', '“괜찮아요”라고 하면서 아닌 게 보일 때 — “죽는 거예요?”라고 물으면 거짓말하지 마세요: “구급차가 오고 있고, 최선을 다하겠습니다”.'],
  ['وصف الإصابة بالتفصيل قدامه، أو سرد إصابات ناس تانية، أو تعريضه لصور وفيديوهات صادمة.', 'Describing the injury in detail in front of them, listing other people’s injuries, or showing them shocking photos and videos.', 'Die Verletzung detailliert beschreiben, andere Verletzte aufzählen oder schockierende Bilder und Videos zeigen.', 'Descrivere la ferita nei dettagli davanti a lui, elencare altri feriti o mostrare foto e video scioccanti.', '앞에서 상처를 자세히 설명하거나 다른 사람 부상을 나열하거나 충격적인 사진·영상을 보여 주기.'],

  ['ما تعملش', 'What not to do', 'Was man nicht tut', 'Cosa non fare', '하지 말아야 할 행동'],
  ['متسيبش الشخص لوحده وهو خايف أو لخبط — لو لازم تقوم، قوله ورجع بسرعة أو سيب حد مكانك.', 'Do not leave a frightened or confused person alone — if you must go, say so and come back fast, or leave someone in your place.', 'Lass eine ängstliche oder verwirrte Person nicht allein — wenn du gehen musst, sag es und komm schnell zurück oder lass jemanden da.', 'Non lasciare sola una persona spaventata o confusa — se devi andare, dillo e torna presto, o lascia qualcuno al tuo posto.', '두려워하거나 혼동하는 사람을 혼자 두지 마세요 — 가야 한다면 말하고 빨리 돌아오거나 누군가를 대신 두세요.'],
  ['ماتلمسش حد مفزوع من غير ما تقوله الأول، وماتقربش من وشه فجأة.', 'Never touch a panicking person without telling them first, and never move suddenly toward their face.', 'Berühre niemanden in Panik ohne Vorwarnung und geh nicht plötzlich ins Gesicht.', 'Non toccare una persona in panico senza avvisarla e non avvicinarti di colpo al viso.', '공황 상태인 사람을 말없이 만지지 말고, 얼굴에 갑자기 다가가지 마세요.'],
  ['ماتجبرهوش يتحرك أو يمشي أو يبص على الإصابة لو ده مش لازم طبيًا.', 'Do not force them to move, walk or look at the injury if it is not medically necessary.', 'Zwinge niemanden zu Bewegung, Gehen oder Hinsehen, wenn es medizinisch nicht nötig ist.', 'Non costringerlo a muoversi, camminare o guardare la ferita se non è necessario.', '의학적으로 필요하지 않다면 움직이거나 걷거나 상처를 보게 강요하지 마세요.'],
  ['ماتجادلوش وماتصححش كلامه قدام الناس، وماتخليهوش يحس إنه عبء أو إنه بيعطّلك.', 'Do not argue or correct them in front of others, and never let them feel a burden or that they are holding you up.', 'Diskutiere nicht und korrigiere nicht vor anderen; lass niemanden sich als Last fühlen.', 'Non discutere e non correggerlo davanti agli altri; non farlo sentire un peso.', '남들 앞에서 논쟁하거나 정정하지 말고, 짐이거나 방해된다고 느끼게 하지 마세요.'],
  ['ماتوعدش بوعد مش مضمون، وماتديش رأي طبي مش من شغلك.', 'Never make a promise you cannot keep, and do not give medical opinions outside your role.', 'Mach keine unhaltbaren Versprechen und gib keine medizinischen Ratschläge außerhalb deiner Rolle.', 'Non promettere ciò che non puoi mantenere e non dare pareri medici fuori dal tuo ruolo.', '지킬 수 없는 약속을 하지 말고, 맡은 역할 밖의 의학적 소견을 말하지 마세요.'],
  ['ماتحكيش اللي قاله لحد تاني — السرية جزء من إنه يحس بالأمان.', 'Do not repeat what they said to anyone else — confidentiality is part of feeling safe.', 'Erzähle nicht weiter, was gesagt wurde — Vertraulichkeit gehört zum Sicherheitsgefühl.', 'Non ripetere ad altri ciò che ha detto — la riservatezza fa parte della sicurezza.', '그 사람이 한 말을 다른 사람에게 옮기지 마세요 — 비밀이 지켜져야 안전하게 느낍니다.'],
  ['ماتكملش وانت مرهق لدرجة إنك بتغلط — اطلب تبديل من الفريق؛ المنقذ المستنزف بيضر أكتر ما بينفع.', 'Do not keep going when you are so exhausted you are making mistakes — ask the team to swap you; an exhausted rescuer does more harm than good.', 'Mach nicht weiter, wenn du so erschöpft bist, dass du Fehler machst — lass dich ablösen; ein erschöpfter Helfer schadet mehr, als er hilft.', 'Non continuare se sei così esausto da sbagliare — chiedi il cambio; un soccorritore esausto fa più danni che bene.', '실수할 만큼 지쳤으면 계속하지 말고 팀에 교대를 요청하세요. 지친 구조자는 도움보다 해가 됩니다.'],

  ['احمي نفسك انت كمان', 'Protect yourself too', 'Schütze dich selbst', 'Proteggi anche te stesso', '자신도 보호하세요'],
  ['أول خطوة: أمّن مكانك. مفيش إسعاف نفسي في مكان فيه خطر عليك انت.', 'First step: secure your own spot. There is no psychological first aid in a place that endangers you.', 'Erster Schritt: sichere deinen Standort. Es gibt keine psychische Erste Hilfe an einem Ort, der dich gefährdet.', 'Primo passo: metti in sicurezza il tuo posto. Non c’è primo soccorso psicologico dove sei in pericolo.', '첫 단계: 자신의 위치를 안전하게. 당신이 위험한 곳에서는 심리적 응급처치도 없습니다.'],
  ['لو لقيت نفسك بتلهث أو إيديك بترعش أو دماغك قفلت: قول «لحظة واحدة»، ابعد خطوة، اتنفس 4–2–6، وارجع. دقيقة واحدة بتنقذ الموقف.', 'If you find yourself gasping, your hands shaking or your mind blanking: say “one moment”, step back, breathe 4–2–6, then return. One minute saves the situation.', 'Wenn du keuchst, die Hände zittern oder der Kopf leer wird: „Einen Moment“, einen Schritt zurück, 4–2–6 atmen, dann zurück. Eine Minute rettet die Lage.', 'Se ti accorgi di ansimare, tremare o di avere la mente vuota: di’ «un attimo», fai un passo indietro, respira 4–2–6 e torna. Un minuto salva la situazione.', '숨이 가쁘거나 손이 떨리거나 머리가 비면: “잠깐만요”라고 말하고 한 발 물러나 4–2–6 호흡 후 돌아오세요. 1분이 상황을 살립니다.'],
  ['لو الشخص عدواني: خليك على مسافة، وحط بينك وبينه حاجة (ترابيزة، باب)، اتكلم هادي وناديه باسمه، وماتخليش نفسك محصور في ركن.', 'If the person turns aggressive: keep your distance, put something between you (a table, a door), speak calmly, use their name, and never let yourself be cornered.', 'Wird die Person aggressiv: Abstand halten, etwas dazwischen bringen (Tisch, Tür), ruhig sprechen, Namen nennen, nicht in die Ecke drängen lassen.', 'Se diventa aggressivo: mantieni la distanza, metti qualcosa in mezzo (tavolo, porta), parla calmo, usa il nome e non farti chiudere in un angolo.', '상대가 공격적이면: 거리를 두고, 사이에 물건(탁자, 문)을 두고, 차분히 이름을 부르며, 구석에 몰리지 마세요.'],
  ['لو حسّيت بخطر عليك: ابعد واتصل بالطوارئ. الانسحاب قرار صح، مش ضعف.', 'If you feel in danger: step away and call the emergency services. Withdrawing is the right call, not weakness.', 'Bei Gefahr für dich: geh weg und ruf den Notruf. Rückzug ist richtig, nicht schwach.', 'Se senti pericolo: allontanati e chiama i soccorsi. Ritirarsi è giusto, non debolezza.', '위험을 느끼면: 물러나 신고하세요. 물러서는 것은 약함이 아니라 옳은 판단입니다.'],
  ['الشخص اللي في وجع ساعات بيشتم أو يدفع من غير قصد — ماتاخدهاش على نفسك وماتردش بنفس الأسلوب.', 'A person in pain may swear or push without meaning to — do not take it personally and do not answer in the same way.', 'Wer Schmerzen hat, flucht oder stößt manchmal ungewollt — nimm es nicht persönlich und antworte nicht genauso.', 'Chi ha dolore a volte impreca o spinge senza volerlo — non prendertela e non rispondere allo stesso modo.', '통증이 심한 사람은 악담하거나 무심코 밀칠 수 있습니다 — 개인적으로 받아들이지 말고 같은 방식으로 대응하지 마세요.'],
  ['بعد المهمة: تفريغ مع زميل، مية وأكل ونوم. لو الأثر فضل أكتر من أسبوعين (كوابيس، خوف مستمر، عدم نوم) اطلب مختص — ده مش ضعف.', 'After the mission: debrief with a colleague, water, food and sleep. If it lasts more than two weeks (nightmares, constant fear, no sleep) see a professional — that is not weakness.', 'Nach dem Einsatz: mit einer Kollegin sprechen, Wasser, Essen, Schlaf. Hält es über zwei Wochen an (Albträume, ständige Angst, kein Schlaf): Fachhilfe holen — keine Schwäche.', 'Dopo la missione: parlane con un collega, acqua, cibo e sonno. Se dura più di due settimane (incubi, paura costante, insonnia) chiedi aiuto professionale — non è debolezza.', '임무 후: 동료와 이야기하고 물·음식·수면을 챙기세요. 2주 이상 지속되면(악몽, 지속적 두려움, 불면) 전문가를 찾으세요 — 약함이 아닙니다.'],
  ['احترم حدودك: ماتشتغلش في مهمة فوق قدرتك الجسدية، واطلب دعم الفريق بدل ما تتحمل لوحدك.', 'Respect your limits: do not take a task beyond your physical capacity, and ask the team for support instead of carrying it alone.', 'Achte auf deine Grenzen: keine Aufgabe über deine körperliche Kraft, und hole Team-Unterstützung statt alles allein zu tragen.', 'Rispetta i tuoi limiti: non prendere incarichi oltre le tue forze e chiedi supporto alla squadra invece di caricarti di tutto.', '자신의 한계를 지키세요: 신체 능력 밖의 임무를 맡지 말고, 혼자 감당하지 말고 팀에 도움을 요청하세요.'],

  ['حالات لازم لها إسعاف أو مختص فورًا', 'Cases needing an ambulance or a professional at once', 'Fälle, die sofort Rettungsdienst oder Fachleute brauchen', 'Casi che richiedono subito soccorsi o uno specialista', '즉시 구급대나 전문가가 필요한 경우'],
  ['مش مستجيب ولا بيتنفس طبيعي → ابدأ الإنعاش فورًا؛ ده مش وقت الإسعاف النفسي الأولي.', 'Not responding and not breathing normally → start CPR at once; this is not the time for psychological first aid.', 'Keine Reaktion, keine normale Atmung → sofort CPR; jetzt ist nicht die Zeit für psychische Erste Hilfe.', 'Non risponde e non respira normale → inizia subito la RCP; non è il momento del primo soccorso psicologico.', '반응도 없고 정상 호흡도 아니면 → 즉시 심폐소생술을 시작하세요. 심리적 응급처치할 때가 아닙니다.'],
  ['بعد صدمة نفسية: تنفس سريع جدًا، تشنج في الإيدين، ألم صدر، أو إغماء → إسعاف فورًا (ممكن يكون شرخ تنفسي أو مشكلة في القلب).', 'After a shock: very fast breathing, hand cramps, chest pain or fainting → ambulance at once (could be hyperventilation tetany or a heart problem).', 'Nach einem Schock: sehr schnelle Atmung, Krämpfe in den Händen, Brustschmerz oder Ohnmacht → sofort Notruf (Hyperventilation oder Herzproblem möglich).', 'Dopo uno shock: respiro molto veloce, crampi alle mani, dolore al petto o svenimento → subito i soccorsi (iperventilazione o problema cardiaco).', '충격 후 매우 빠른 호흡, 손 경련, 가슴 통증, 실신 → 즉시 신고(과호흡 또는 심장 문제 가능).'],
  ['كلام عن إيذاء النفس أو عن الموت أو إنه «هيرتاح لو اختفى» → مختص فورًا، وماتسيبهوش لوحده لحظة.', 'Talk of self-harm, death, or “everyone would be better off without me” → a professional at once, and do not leave them alone for a moment.', 'Rede von Selbstverletzung, Tod oder „alle wären ohne mich besser dran“ → sofort Fachhilfe und keinen Moment allein lassen.', 'Discorsi di autolesionismo, morte o «starebbero meglio senza di me» → subito uno specialista e non lasciarlo solo un istante.', '자해·죽음·“나 없으면 다 나을 거야” 같은 말 → 즉시 전문가, 잠시도 혼자 두지 마세요.'],
  ['أكتر من أسبوعين: كوابيس، خوف مستمر، عدم قدرة على النوم أو الشغل → مختص نفسي.', 'More than two weeks: nightmares, constant fear, inability to sleep or work → a mental-health professional.', 'Über zwei Wochen: Albträume, ständige Angst, kein Schlaf, keine Arbeit → psychologische Fachhilfe.', 'Oltre due settimane: incubi, paura costante, non riesce a dormire o lavorare → specialista.', '2주 이상 악몽, 지속적 두려움, 수면·업무 불가 → 정신건강 전문가.'],
  ['فقد القدرة على الكلام أو الحركة بعد صدمة، أو نوبات هلع متكررة → مختص، مش بس كلام هادي.', 'Losing the ability to speak or move after a shock, or repeated panic attacks → a professional, not just calm words.', 'Nach einem Schock nicht sprechen oder sich nicht bewegen können, oder wiederkehrende Panikattacken → Fachhilfe, nicht nur ruhige Worte.', 'Perdere la parola o il movimento dopo uno shock, o attacchi di panico ripetuti → uno specialista, non solo parole calme.', '충격 후 말하거나 움직이지 못함, 반복되는 공황 발작 → 차분한 말만이 아니라 전문가가 필요합니다.'],
]
for (const row of PSYCH_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── نصائح عامة: حوادث شائعة وإزاي تتصرف ──────────────────
const TIPS_ROWS = [
  ['نصائح عامة', 'General safety tips', 'Allgemeine Sicherheitstipps', 'Consigli generali', '일반 안전 수칙'],
  ['حوادث شائعة وإزاي تتصرف فيها — خطوة بخطوة، وجوه كل حادث الحاجات الممنوعة.', 'Common incidents and how to handle them — step by step, with what is forbidden in each one.', 'Häufige Unfälle und wie du handelst — Schritt für Schritt, mit dem Verbotenen in jedem Fall.', 'Incidenti comuni e come comportarsi — passo passo, con ciò che è vietato in ogni caso.', '자주 일어나는 사고와 대처법 — 단계별로, 각 상황의 금지 사항까지.'],
  ['حوادث شائعة وإزاي تتصرف فيها — التصرف الصح والممنوع في كل حالة، من غير نت.', 'Common incidents and how to handle them — what to do and what never to do, offline.', 'Häufige Unfälle und wie du handelst — richtig und verboten, offline.', 'Incidenti comuni e come comportarti — cosa fare e cosa evitare, offline.', '자주 있는 사고와 대처법 — 해야 할 일과 금지 사항, 오프라인.'],
  ['النصائح محفوظة جوه التطبيق — بتفتح من غير شبكة.', 'The tips are stored inside the app — they open with no connection.', 'Die Tipps liegen in der App — sie öffnen ohne Verbindung.', 'I consigli sono dentro l’app — si aprono senza connessione.', '팁은 앱 안에 저장되어 연결 없이 열립니다.'],
  ['قواعد ذهبية قبل أي حادث', 'Golden rules before any incident', 'Goldene Regeln vor jedem Notfall', 'Regole d’oro prima di ogni emergenza', '사고 전 황금 수칙'],
  ['تنطبق على كل الحالات', 'Apply to every case', 'Gelten für alle Fälle', 'Valgono per ogni caso', '모든 상황에 적용'],
  ['ابحث في النصائح (مثلًا: حريق، غاز)', 'Search the tips (e.g. fire, gas)', 'Tipps durchsuchen (z. B. Feuer, Gas)', 'Cerca nei consigli (es. incendio, gas)', '팁 검색 (예: 화재, 가스)'],
  ['اضغط على أي حادث تقرا التصرف الصح والممنوع.', 'Tap any incident to read what to do and what never to do.', 'Tippe auf einen Unfall für richtig und verboten.', 'Tocca un incidente per leggere cosa fare e cosa evitare.', '사고를 눌러 해야 할 일과 금지 사항을 확인하세요.'],
  ['اعمل كده', 'Do this', 'So handeln', 'Fai così', '이렇게 하세요'],
  ['ممنوع تمامًا', 'Never do this', 'Niemals', 'Mai', '절대 금지'],
  ['إرشاد عام للتوعية — مش بديل عن الحماية المدنية أو الإسعاف أو الطبيب. في أي حالة خطيرة اتصل بالطوارئ فورًا.', 'General awareness guidance — not a substitute for the civil defence, an ambulance or a doctor. In any serious case call the emergency services at once.', 'Allgemeine Hinweise — kein Ersatz für Feuerwehr, Rettungsdienst oder Arzt. In jedem ernsten Fall sofort den Notruf.', 'Indicazioni generali — non sostituiscono vigili del fuoco, ambulanza o medico. In ogni caso grave chiama subito i soccorsi.', '일반 안내 — 소방·구급·의사를 대신하지 않습니다. 심각한 상황에서는 즉시 신고하세요.'],
  ['المطافئ', 'Fire', 'Feuerwehr', 'Vigili del fuoco', '소방'],
  ['الإسعاف', 'Ambulance', 'Rettungsdienst', 'Ambulanza', '구급'],
  ['الشرطة', 'Police', 'Polizei', 'Polizia', '경찰'],

  ['أمّن نفسك الأول — منقذ مصاب مش هينفع ينقذ حد. اتصل بالطوارئ بدري مش في الآخر.', 'Secure yourself first — an injured rescuer cannot save anyone. Call the emergency services early, not last.', 'Sichere dich zuerst ab — ein verletzter Helfer kann niemanden retten. Rufe früh den Notruf, nicht zuletzt.', 'Metti in sicurezza te stesso per primo — un soccorritore ferito non salva nessuno. Chiama subito i soccorsi, non alla fine.', '먼저 자신의 안전을 확보하세요 — 다친 구조자는 아무도 구할 수 없습니다. 신고는 마지막이 아니라 먼저 하세요.'],
  ['اتصل بالمطافئ 180 · الإسعاف 123 · الشرطة 122، وقول المكان بدقة وعدد المصابين.', 'Call fire 180 · ambulance 123 · police 122, and give the exact place and number of casualties.', 'Feuerwehr 180 · Rettung 123 · Polizei 122, und nenne den genauen Ort und die Zahl der Verletzten.', 'Chiama vigili del fuoco 180 · ambulanza 123 · polizia 122, e indica il luogo esatto e il numero dei feriti.', '소방 180 · 구급 123 · 경찰 122에 신고하고 정확한 위치와 부상자 수를 알리세요.'],
  ['ما تقفش للفرجة أو التصوير — بتعرقل الإنقاذ وبتعرّضك انت كمان للخطر.', 'Do not stop to watch or film — it blocks the rescue and puts you in danger too.', 'Bleib nicht zum Schauen oder Filmen stehen — das behindert die Rettung und gefährdet dich selbst.', 'Non fermarti a guardare o filmare — ostacola i soccorsi e mette in pericolo anche te.', '구경하거나 촬영하려고 멈추지 마세요 — 구조를 방해하고 자신도 위험해집니다.'],
  ['ما تدخلش مكان خطر (دخان كثيف، نار، تسريب غاز) من غير معدات حماية.', 'Never enter a dangerous space (thick smoke, fire, gas leak) without protective equipment.', 'Betritt einen Gefahrenbereich (dichter Rauch, Feuer, Gasleck) nie ohne Schutzausrüstung.', 'Non entrare in un luogo pericoloso (fumo denso, fuoco, fuga di gas) senza protezioni.', '보호 장비 없이 위험한 곳(짙은 연기, 화재, 가스 누출)에 들어가지 마세요.'],
  ['ما تحركش مصاب بشبهة إصابة في الرقبة أو العمود الفقري إلا لو فيه خطر مباشر زي حريق.', 'Do not move a casualty with a suspected neck or spine injury unless there is immediate danger such as fire.', 'Bewege eine verletzte Person mit Verdacht auf Hals- oder Wirbelsäulenverletzung nicht, außer bei unmittelbarer Gefahr wie Feuer.', 'Non spostare un ferito con sospetta lesione al collo o alla colonna, salvo pericolo immediato come un incendio.', '화재 같은 즉각적인 위험이 아니라면 목·척추 손상이 의심되는 부상자를 움직이지 마세요.'],

  ['حريق عربية على الطريق', 'Car on fire on the road', 'Brennendes Auto auf der Straße', 'Auto in fiamme sulla strada', '도로 위 차량 화재'],
  ['أول شخص لازم تنقذه هو أنت — أبعد عن النار وما تقفش للفرجة.', 'The first person to save is you — stay clear of the fire and do not stop to watch.', 'Der Erste, den du retten musst, bist du — bleib weg vom Feuer und halte nicht zum Schauen an.', 'La prima persona da salvare sei tu — allontanati dal fuoco e non fermarti a guardare.', '가장 먼저 살릴 사람은 바로 자신입니다 — 불에서 떨어지고 구경하지 마세요.'],
  ['ابعد عربيتك عن مصدر الحريق، ولو لازم تقف اختار مكان آمن بعيد عن الدخان وحركة السيارات.', 'Move your car away from the fire; if you must stop, choose a safe spot clear of the smoke and traffic.', 'Bring dein Auto vom Feuer weg; wenn du halten musst, wähle einen sicheren Platz abseits von Rauch und Verkehr.', 'Allontana l’auto dal fuoco; se devi fermarti, scegli un punto sicuro lontano da fumo e traffico.', '차를 불에서 멀리 두고, 꼭 세워야 한다면 연기와 차량 통행에서 떨어진 안전한 곳을 고르세요.'],
  ['لو عربيتك هي اللي ولعت: أوقفها في مكان آمن، اطفي المحرك، وانزل فورًا انت وكل اللي معاك.', 'If your own car is on fire: stop in a safe place, switch off the engine and get everyone out at once.', 'Brennt dein eigenes Auto: an einem sicheren Ort anhalten, Motor aus, sofort alle aussteigen.', 'Se è la tua auto a bruciare: fermati in un luogo sicuro, spegni il motore e fai scendere tutti subito.', '내 차에 불이 났다면 안전한 곳에 세우고 시동을 끈 뒤 모두 즉시 내리세요.'],
  ['اترك الشنط والمتعلقات، وابعد عن العربية، وما ترجعش لها تاني.', 'Leave bags and belongings, walk away and do not go back.', 'Lass Taschen und Sachen liegen, geh weg und kehre nicht zurück.', 'Lascia borse e oggetti, allontanati e non tornare.', '가방과 소지품은 두고 떠나며 다시 돌아가지 마세요.'],
  ['اتصل بالمطافئ 180 والإسعاف 123، وقول المكان بدقة — وأرسل استدعاء من التطبيق.', 'Call fire 180 and ambulance 123, give the exact spot — and send an alert from the app.', 'Rufe Feuerwehr 180 und Rettung 123, nenne den genauen Ort — und sende einen Notruf aus der App.', 'Chiama vigili del fuoco 180 e ambulanza 123, indica il punto esatto — e invia un allarme dall’app.', '소방 180·구급 123에 신고하고 정확한 위치를 알리세요 — 앱에서 알림도 보내세요.'],
  ['ما تقفش تتفرج أو تصوّر الحادث.', 'Do not stop to watch or film the scene.', 'Halte nicht an, um zu schauen oder zu filmen.', 'Non fermarti a guardare o filmare.', '구경하거나 촬영하려고 멈추지 마세요.'],
  ['ما تدخلش دخان كثيف عشان تنقذ حد من غير معدات حماية — ممكن تفقد وعيك وتحتاج إنقاذ انت كمان.', 'Never enter thick smoke to rescue someone without protective gear — you may pass out and need rescuing yourself.', 'Geh nie ohne Schutzausrüstung in dichten Rauch — du kannst ohnmächtig werden und selbst gerettet werden müssen.', 'Non entrare nel fumo denso senza protezioni — puoi svenire e aver bisogno di essere salvato.', '보호 장비 없이 짙은 연기 속으로 들어가지 마세요 — 의식을 잃고 직접 구조받아야 할 수 있습니다.'],
  ['ما تحاولش تفتح كبوت عربية ولعت لو فيه دخان كثيف أو لهب قريب.', 'Do not open the bonnet of a burning car if there is thick smoke or nearby flame.', 'Öffne die Motorhaube eines brennenden Autos nicht bei dichtem Rauch oder nahen Flammen.', 'Non aprire il cofano di un’auto in fiamme con fumo denso o fiamme vicine.', '짙은 연기나 가까운 불꽃이 있으면 불타는 차의 보닛을 열지 마세요.'],
  ['الحريق في ناقلة وقود أو تسريب بنزين خطر أكبر بكتير — ابتعد واتركه لفرق الحماية المدنية.', 'A fire in a fuel tanker or a petrol leak is far more dangerous — get away and leave it to the civil defence.', 'Feuer in einem Tanklastwagen oder ein Benzinleck ist viel gefährlicher — wegbleiben und der Feuerwehr überlassen.', 'Un incendio in un’autocisterna o una perdita di benzina è molto più pericoloso — allontanati e lascia fare ai vigili.', '유조차 화재나 휘발유 누출은 훨씬 위험합니다 — 멀리 떨어져 소방대에 맡기세요.'],

  ['هدوم شخص ولعت', 'Someone’s clothes on fire', 'Kleidung in Flammen', 'Vestiti in fiamme', '옷에 불이 붙은 사람'],
  ['الجري بيغذي اللهب — احفظ: قف، انبطح، غطّي وشك، اتدحرج.', 'Running feeds the flames — remember: stop, drop, cover your face, roll.', 'Rennen nährt die Flammen — merke: stehen bleiben, hinlegen, Gesicht schützen, rollen.', 'Correre alimenta le fiamme — ricorda: fermati, sdraiati, copri il viso, rotola.', '뛰면 불길이 커집니다 — 멈추고, 엎드리고, 얼굴을 가리고, 구르세요.'],
  ['اطلب منه يقف فورًا، وينبطح على الأرض، ويغطي وجهه بإيديه.', 'Tell them to stop at once, drop to the ground and cover their face with their hands.', 'Sofort stehen bleiben lassen, auf den Boden legen, Gesicht mit den Händen schützen.', 'Digli di fermarsi subito, sdraiarsi a terra e coprirsi il viso con le mani.', '즉시 멈추고 바닥에 엎드려 손으로 얼굴을 가리라고 하세요.'],
  ['خلّيه يتدحرج على الأرض لحد ما اللهب يطفي — الجري بيخلي النار تنتشر أسرع.', 'Have them roll on the ground until the flames go out — running spreads the fire faster.', 'Auf dem Boden rollen, bis die Flammen aus sind — Rennen verbreitet das Feuer schneller.', 'Fallо rotolare a terra finché le fiamme si spengono — correre le diffonde più in fretta.', '불이 꺼질 때까지 바닥을 구르게 하세요 — 뛰면 불이 더 빨리 번집니다.'],
  ['لو ده آمن لك: استخدم بطانية إطفاء أو غطاء مناسب لإخماد اللهب من غير ما تغطي الوجه.', 'If it is safe for you: smother the flames with a fire blanket or a suitable cover, without covering the face.', 'Wenn es für dich sicher ist: Flammen mit Löschdecke oder geeigneter Decke ersticken, ohne das Gesicht zu bedecken.', 'Se è sicuro per te: soffoca le fiamme con una coperta antifiamma o un telo adatto, senza coprire il viso.', '본인에게 안전하다면 얼굴은 가리지 않은 채 방화담요나 적절한 천으로 불을 덮어 끄세요.'],
  ['مياه جارية متاحة بتنفع لإطفاء النار في الملابس، وبعد الإطفاء اطلب الإسعاف فورًا.', 'Running water, if available, helps on burning clothes; once it is out, call an ambulance at once.', 'Fließendes Wasser hilft bei brennender Kleidung; danach sofort den Notruf.', 'L’acqua corrente aiuta sui vestiti in fiamme; spento il fuoco chiama subito i soccorsi.', '흐르는 물은 불붙은 옷에 도움이 됩니다. 불을 끈 뒤 즉시 신고하세요.'],
  ['ما تخليش الشخص يجري أو يهرب وهو مشتعل.', 'Do not let the person run or flee while alight.', 'Lass die Person nicht brennend rennen oder fliehen.', 'Non lasciare che corra o fugga mentre brucia.', '불붙은 채로 뛰거나 도망가게 두지 마세요.'],
  ['ما تغطيش وشه وقت الإطفاء، وما تعرّضش نفسك للنار من غير حماية.', 'Do not cover the face while smothering, and do not expose yourself to the fire unprotected.', 'Bedecke beim Ersticken nicht das Gesicht und setze dich dem Feuer nicht ungeschützt aus.', 'Non coprire il viso mentre spegni e non esporti al fuoco senza protezione.', '불을 끄는 동안 얼굴을 덮지 말고, 보호 없이 불에 노출되지 마세요.'],
  ['ما تشيلش هدوم ملتصقة بالجلد — الهدوم غير الملتصقة بس هي اللي تتشال.', 'Do not pull off clothing stuck to the skin — remove only what is not stuck.', 'Kleidung, die an der Haut klebt, nicht abziehen — nur nicht klebende entfernen.', 'Non togliere i vestiti attaccati alla pelle — solo quelli non attaccati.', '피부에 붙은 옷은 떼지 말고, 붙지 않은 것만 벗기세요.'],
  ['استنشاق دخان الهدوم خطر حتى لو الحرق الظاهر بسيط — التقييم الطبي لازم.', 'Inhaling smoke from clothing is dangerous even if the visible burn looks minor — a medical check is needed.', 'Das Einatmen des Rauchs ist gefährlich, auch wenn die sichtbare Verbrennung klein wirkt — ärztlich abklären.', 'Inalare il fumo dei vestiti è pericoloso anche se l’ustione sembra lieve — serve una valutazione medica.', '옷에서 나는 연기 흡입은 화상이 작아 보여도 위험합니다 — 의료 평가가 필요합니다.'],

  ['الحروق: أول 20 دقيقة', 'Burns: the first 20 minutes', 'Verbrennungen: die ersten 20 Minuten', 'Ustioni: i primi 20 minuti', '화상: 첫 20분'],
  ['ماء جاري بارد باعتدال هو الإسعاف الأول — مش وصفات المطبخ.', 'Gently cool running water is the first aid — not kitchen remedies.', 'Handwarmes fließendes Wasser ist die Erste Hilfe — keine Küchenrezepte.', 'Acqua corrente tiepida è il primo soccorso — non i rimedi della cucina.', '미지근한 흐르는 물이 응급처치입니다 — 주방 요리법이 아닙니다.'],
  ['حط مكان الحرق تحت مياه جارية باردة باعتدال لمدة 20 دقيقة — مش تلج ولا مياه مثلجة.', 'Hold the burn under gently cool running water for 20 minutes — no ice, no ice water.', 'Verbrennung 20 Minuten unter handwarmes fließendes Wasser — kein Eis, kein Eiswasser.', 'Tieni l’ustione sotto acqua corrente tiepida per 20 minuti — niente ghiaccio.', '미지근한 흐르는 물에 20분간 담그세요 — 얼음은 금지입니다.'],
  ['شيل الهدوم غير الملتصقة برفق، وشيل الخواتم والساعات والأساور القريبة من الحرق قبل التورم.', 'Gently remove loose clothing, and take off rings, watches and bracelets near the burn before swelling starts.', 'Lose Kleidung vorsichtig entfernen, Ringe, Uhren und Armbänder vor der Schwellung abnehmen.', 'Togli con delicatezza i vestiti non attaccati e anelli, orologi e bracciali prima del gonfiore.', '붙지 않은 옷을 조심히 벗기고, 붓기 전에 반지·시계·팔찌를 빼세요.'],
  ['غطّي الحرق بغطاء نظيف وجاف وغير لاصق، من غير ضغط أو ربط محكم، ودفّي باقي الجسم.', 'Cover the burn with a clean, dry, non-stick dressing, without pressure, and keep the rest of the body warm.', 'Mit sauberem, trockenem, nicht klebendem Verband abdecken, ohne Druck, Rest des Körpers warm halten.', 'Copri con una garza pulita, asciutta e non adesiva, senza stringere, e tieni caldo il resto del corpo.', '깨끗하고 마른 비접착 드레싱으로 압박 없이 덮고, 나머지 몸은 따뜻하게 하세요.'],
  ['حرق واسع، أو في الوجه أو اليدين أو القدمين أو المفاصل، أو حرق كهربائي أو كيميائي → إسعاف فورًا.', 'A large burn, or one on the face, hands, feet or joints, or an electrical or chemical burn → ambulance at once.', 'Große Verbrennung oder an Gesicht, Händen, Füßen, Gelenken, oder Strom-/Chemikalienverbrennung → sofort Notruf.', 'Ustione estesa o a viso, mani, piedi, articolazioni, o elettrica o chimica → subito i soccorsi.', '넓은 화상, 얼굴·손·발·관절 화상, 전기·화학 화상 → 즉시 신고하세요.'],
  ['ما تشدش قماش ساح أو ملتصق بالجلد — ممكن تشيل معاه جلد وأنسجة وتزود الإصابة.', 'Do not pull melted or stuck fabric — you may tear skin and tissue away and deepen the injury.', 'Geschmolzenen oder klebenden Stoff nicht ziehen — Haut und Gewebe können mitreißen.', 'Non tirare tessuto sciolto o attaccato — puoi strappare pelle e tessuti.', '녹거나 붙은 천을 당기지 마세요 — 피부와 조직이 함께 떨어질 수 있습니다.'],
  ['ممنوع على الحرق: معجون أسنان، سمنة أو زبدة، زيت، قهوة، دقيق، تلج مباشر، كريمات أو وصفات منزلية.', 'Never on a burn: toothpaste, ghee or butter, oil, coffee, flour, direct ice, creams or home remedies.', 'Nie auf eine Verbrennung: Zahnpasta, Butter, Öl, Kaffee, Mehl, direktes Eis, Cremes oder Hausmittel.', 'Mai su un’ustione: dentifricio, burro, olio, caffè, farina, ghiaccio diretto, creme o rimedi casalinghi.', '화상에 금지: 치약, 버터, 기름, 커피, 밀가루, 직접적인 얼음, 크림이나 민간요법.'],
  ['ما تفتحش فقاقيع الحروق وما تقشرش الجلد بنفسك.', 'Do not pop burn blisters or peel the skin yourself.', 'Blasen nicht öffnen und Haut nicht selbst abziehen.', 'Non aprire le bolle né spellare la pelle.', '물집을 터뜨리거나 피부를 벗기지 마세요.'],
  ['الحرق اللي مش بيوجع ممكن يكون أعمق وأخطر — متحكمش على خطورته من شدة الألم.', 'A burn that does not hurt can be deeper and more serious — do not judge it by the pain.', 'Eine schmerzfreie Verbrennung kann tiefer und gefährlicher sein — nicht nach dem Schmerz urteilen.', 'Un’ustione che non fa male può essere più profonda e grave — non giudicare dal dolore.', '아프지 않은 화상이 더 깊고 위험할 수 있습니다 — 통증으로 판단하지 마세요.'],

  ['استنشاق الدخان', 'Smoke inhalation', 'Rauchgasinhalation', 'Inalazione di fumo', '연기 흡입'],
  ['ممكن تخرج من الحريق من غير حرق واحد… وتكون في خطر شديد.', 'You can come out of a fire with no burns at all — and still be in serious danger.', 'Man kann ohne jede Verbrennung aus einem Feuer kommen — und trotzdem in großer Gefahr sein.', 'Puoi uscire da un incendio senza una bruciatura — ed essere comunque in grave pericolo.', '화상 하나 없이 불에서 나왔는데도 심각한 위험에 있을 수 있습니다.'],
  ['ابعد المصاب عن الدخان لهواء نضيف، وافتح الشبابيك والأبواب للتهوية لو المكان آمن.', 'Move them away from the smoke into clean air, and open windows and doors to ventilate if it is safe.', 'Weg vom Rauch an frische Luft, Fenster und Türen lüften, wenn es sicher ist.', 'Portalo via dal fumo all’aria pulita e apri porte e finestre se è sicuro.', '연기에서 떨어져 깨끗한 공기로 옮기고, 안전하다면 창문과 문을 열어 환기하세요.'],
  ['لو فيه بحة صوت، كحة، سخام حول الأنف والفم، أو صعوبة تنفس → إسعاف فورًا.', 'Hoarse voice, cough, soot around nose and mouth, or difficulty breathing → ambulance at once.', 'Heisere Stimme, Husten, Ruß um Nase und Mund oder Atemnot → sofort Notruf.', 'Voce rauca, tosse, fuliggine intorno a naso e bocca o difficoltà a respirare → subito i soccorsi.', '쉰 목소리, 기침, 코·입 주변 그을음, 호흡 곤란 → 즉시 신고하세요.'],
  ['راقب التنفس ودرجة الوعي، ولو مش بيتنفس طبيعي ابدأ الإنعاش القلبي الرئوي واطلب الإسعاف.', 'Watch their breathing and consciousness; if breathing is not normal start CPR and call an ambulance.', 'Atmung und Bewusstsein beobachten; bei abnormer Atmung sofort CPR und Notruf.', 'Controlla respiro e coscienza; se il respiro non è normale inizia la rianimazione e chiama i soccorsi.', '호흡과 의식을 관찰하고, 호흡이 정상적이지 않으면 심폐소생술을 시작하고 신고하세요.'],
  ['أي استنشاق دخان في مكان مغلق لازم يتقيّم طبياً، حتى لو المصاب بيتكلم وشكله كويس.', 'Any smoke inhalation in an enclosed space needs a medical assessment, even if they talk and look fine.', 'Jede Rauchinhalation in geschlossenen Räumen muss ärztlich abgeklärt werden, auch wenn die Person normal wirkt.', 'Ogni inalazione di fumo in ambiente chiuso richiede una valutazione medica, anche se la persona sembra bene.', '밀폐된 공간에서의 연기 흡입은 말을 하고 괜찮아 보여도 의료 평가가 필요합니다.'],
  ['ما تدخلش مكان مليان دخان من غير معدات حماية.', 'Do not enter a smoke-filled space without protective equipment.', 'Betritt keinen verrauchten Raum ohne Schutzausrüstung.', 'Non entrare in un ambiente pieno di fumo senza protezioni.', '보호 장비 없이 연기가 가득한 곳에 들어가지 마세요.'],
  ['ما تحطش المصاب على ضهره لو بيستفرغ، وما تسيبوش لوحده.', 'Do not lay them on their back if they are vomiting, and do not leave them alone.', 'Bei Erbrechen nicht auf den Rücken legen und nicht allein lassen.', 'Non metterlo supino se vomita e non lasciarlo solo.', '구토 중이면 등을 대고 눕히지 말고 혼자 두지 마세요.'],
  ['ما تديلوش أكل أو شرب لو الإصابة شديدة أو محتاج تدخل طبي عاجل.', 'Do not give food or drink if the injury is serious or urgent medical help is needed.', 'Keine Nahrung oder Getränke bei schwerer Verletzung oder dringendem medizinischem Bedarf.', 'Non dare cibo né bevande se la lesione è grave o serve un intervento urgente.', '부상이 심하거나 응급 치료가 필요하면 음식이나 음료를 주지 마세요.'],
  ['تورم مجرى التنفس ممكن يتطور بعد التعرض للحريق — البحة وصعوبة التنفس علامات إنذار.', 'Airway swelling can develop hours after fire exposure — hoarseness and breathing trouble are warning signs.', 'Die Atemwege können sich nach Stunden zuschwellen — Heiserkeit und Atemnot sind Warnzeichen.', 'Il gonfiore delle vie aeree può comparire dopo ore — raucedine e difficoltà respiratorie sono segnali d’allarme.', '기도 부종은 몇 시간 뒤에 나타날 수 있습니다 — 쉰 목소리와 호흡 곤란은 경고 신호입니다.'],
  ['تسريب بنزين أو حريق ناقلة وقود', 'Petrol leak or fuel tanker fire', 'Benzinleck oder brennender Tanklastwagen', 'Perdita di benzina o autocisterna in fiamme', '휘발유 누출·유조차 화재'],
  ['خطر اشتعال ممتد وانفجار — أبعد واتركها للحماية المدنية.', 'Risk of a spreading fire and explosion — get away and leave it to the civil defence.', 'Gefahr von Ausbreitung und Explosion — wegbleiben und der Feuerwehr überlassen.', 'Rischio di incendio esteso ed esplosione — allontanati e lascia fare ai vigili.', '불이 번지고 폭발할 위험 — 멀리 떨어져 소방대에 맡기세요.'],
  ['ابتعد لأبعد مسافة ممكنة، عكس اتجاه الريح والدخان.', 'Get as far away as you can, upwind of the smoke.', 'So weit wie möglich weg, gegen den Wind und den Rauch.', 'Allontanati il più possibile, controvento rispetto a fumo e vapori.', '연기와 반대 방향으로 최대한 멀리 떨어지세요.'],
  ['لو التسريب قريب منك: اخرج من المكان سيرًا على قدميك، وبعيد عن بقع البنزين.', 'If the leak is close: walk out of the area, staying away from the petrol pools.', 'Ist das Leck nah: zu Fuß raus, weg von den Benzinlachen.', 'Se la perdita è vicina: esci a piedi, lontano dalle chiazze di benzina.', '누출이 가까우면 휘발유 웅덩이를 피해 걸어서 벗어나세요.'],
  ['أبعد الناس والسيارات، وامنع التدخين وأي شرارة أو محرك شغال.', 'Keep people and cars away, and stop smoking, sparks and running engines.', 'Menschen und Autos fernhalten, Rauchen, Funken und laufende Motoren unterbinden.', 'Allontana persone e auto, vieta fumo, scintille e motori accesi.', '사람과 차량을 멀리하고 흡연·불꽃·시동 켜진 차를 막으세요.'],
  ['اتصل بالمطافئ 180 وقول صريح إنها ناقلة وقود أو تسريب — المعلومة دي بتغيّر طريقة التعامل.', 'Call fire 180 and say clearly it is a fuel tanker or a leak — that changes how they respond.', 'Rufe 180 und sage klar: Tanklastwagen oder Leck — das ändert das Vorgehen.', 'Chiama il 180 e di’ chiaramente che è un’autocisterna o una perdita — cambia l’intervento.', '소방 180에 유조차 또는 누출이라고 분명히 말하세요 — 대응 방식이 달라집니다.'],
  ['ما تقربش من الناقلة وما تحاولش تطفيها بنفسك.', 'Do not go near the tanker and do not try to put it out yourself.', 'Nicht zum Tankwagen hin und nicht selbst löschen.', 'Non avvicinarti all’autocisterna e non provare a spegnerla.', '유조차에 접근하지 말고 직접 끄려 하지 마세요.'],
  ['ما تقفش في اتجاه الدخان أو مسار الخطر.', 'Do not stand in the path of the smoke or the hazard.', 'Steh nicht im Rauch oder in der Gefahrenrichtung.', 'Non stare nella direzione del fumo o del pericolo.', '연기나 위험 경로에 서 있지 마세요.'],
  ['ما تشغّلش عربيتك لو البقعة تحتك أو في اتجاهها.', 'Do not start your car if the spill is under it or in its path.', 'Starte dein Auto nicht, wenn die Lache darunter oder davor ist.', 'Non avviare l’auto se la chiazza è sotto o davanti.', '웅덩이가 차 아래나 앞에 있으면 시동을 걸지 마세요.'],
  ['أبخرة البنزين بتشتعل من شرارة بعيدة — الخطر مش عند النار بس.', 'Petrol vapour can ignite from a distant spark — the danger is not just the flame.', 'Benzindämpfe entzünden sich durch weit entfernte Funken — die Gefahr ist nicht nur die Flamme.', 'I vapori di benzina si accendono anche da lontano — il pericolo non è solo la fiamma.', '휘발유 증기는 멀리 있는 불꽃에도 점화됩니다 — 위험은 불꽃만이 아닙니다.'],

  ['صعقة أو حريق كهربائي', 'Electric shock or electrical fire', 'Stromschlag oder Kabelbrand', 'Scossa o incendio elettrico', '감전·전기 화재'],
  ['افصل التيار قبل أي لمس — الكهرباء ممكن تقتل المنقذ كمان.', 'Cut the power before touching — electricity can kill the rescuer too.', 'Vor dem Anfassen den Strom abschalten — Strom kann auch den Helfer töten.', 'Togli la corrente prima di toccare — l’elettricità può uccidere anche chi soccorre.', '만지기 전에 전원을 차단하세요 — 전기는 구조자도 죽일 수 있습니다.'],
  ['افصل التيار من مكان آمن (القاطع الرئيسي) قبل أي لمس للمصاب أو للسلك.', 'Switch off the power at a safe point (main breaker) before touching the casualty or the wire.', 'Strom an sicherer Stelle (Hauptschalter) abschalten, bevor du Person oder Kabel berührst.', 'Togli la corrente da un punto sicuro (interruttore generale) prima di toccare la persona o il cavo.', '부상자나 전선을 만지기 전에 안전한 곳(메인 차단기)에서 전원을 끄세요.'],
  ['لو مش قادر تفصل: استخدم حاجة جافة غير موصلة (خشب جاف) لتبعيد السلك — بحذر شديد ومن غير ما تلمس المصاب.', 'If you cannot switch off: use a dry non-conductor (dry wood) to push the wire away, with great care and without touching the casualty.', 'Wenn du nicht abschalten kannst: Kabel mit trockenem, nicht leitendem Gegenstand (trockenes Holz) wegschieben, sehr vorsichtig, ohne die Person zu berühren.', 'Se non puoi togliere la corrente: allontana il cavo con un oggetto asciutto non conduttivo (legno secco), con molta cautela e senza toccare la persona.', '전원을 끌 수 없다면 마른 나무 같은 비전도성 물체로 전선을 밀어내되, 부상자를 만지지 말고 매우 조심하세요.'],
  ['اطلب الإسعاف، وراقب التنفس، وابدأ الإنعاش لو مش بيتنفس طبيعي.', 'Call an ambulance, watch the breathing and start CPR if it is not normal.', 'Notruf, Atmung beobachten, bei abnormer Atmung mit CPR beginnen.', 'Chiama i soccorsi, controlla il respiro e inizia la rianimazione se non è normale.', '신고하고 호흡을 관찰하며, 정상적이지 않으면 심폐소생술을 시작하세요.'],
  ['الحريق الكهربائي: طفاية بودرة أو ثاني أكسيد الكربون بعد فصل التيار فقط — ومياه ممنوعة.', 'Electrical fire: powder or CO2 extinguisher only after the power is off — and no water.', 'Kabelbrand: Pulver- oder CO2-Löscher nur nach dem Abschalten — kein Wasser.', 'Incendio elettrico: estintore a polvere o CO2 solo dopo aver tolto la corrente — niente acqua.', '전기 화재: 전원을 끈 뒤에만 분말·CO2 소화기 — 물은 금지입니다.'],
  ['ما تلمسش المصاب لو لسه متصل بمصدر الكهرباء.', 'Do not touch the casualty if still connected to the power source.', 'Die Person nicht berühren, solange sie noch am Strom ist.', 'Non toccare la persona se è ancora collegata alla corrente.', '아직 전원에 연결되어 있으면 부상자를 만지지 마세요.'],
  ['ممنوع مياه على حريق كهربائي مصدره لسه متصل.', 'No water on an electrical fire that is still live.', 'Kein Wasser auf einen noch stromführenden Brand.', 'Niente acqua su un incendio elettrico ancora sotto tensione.', '전원이 살아 있는 전기 화재에 물을 붓지 마세요.'],
  ['ما تفترضش إن الإصابة بسيطة من شكل الحرق الظاهر على الجلد.', 'Do not assume it is minor from the burn visible on the skin.', 'Nicht annehmen, es sei harmlos, nur weil die Hautverbrennung klein ist.', 'Non pensare che sia lieve dalla bruciatura sulla pelle.', '피부 화상만 보고 가볍다고 판단하지 마세요.'],
  ['الحروق الكهربائية بتسبب إصابات داخلية واضطرابات في ضربات القلب حتى لو العلامة صغيرة.', 'Electrical burns can cause internal injury and heart rhythm problems even with small marks.', 'Stromverbrennungen können innere Verletzungen und Herzrhythmusstörungen verursachen, auch bei kleinen Spuren.', 'Le ustioni elettriche possono causare lesioni interne e aritmie anche con segni piccoli.', '전기 화상은 흔적이 작아도 내부 손상과 심장 리듬 이상을 일으킬 수 있습니다.'],

  ['حروق كيميائية', 'Chemical burns', 'Chemikalienverbrennungen', 'Ustioni chimiche', '화학 화상'],
  ['احمِ نفسك الأول — وما تحاولش تعادل المادة.', 'Protect yourself first — and do not try to neutralise the substance.', 'Schütze dich zuerst — und versuche nicht, den Stoff zu neutralisieren.', 'Proteggi prima te stesso — e non cercare di neutralizzare la sostanza.', '자신을 먼저 보호하고, 물질을 중화하려 하지 마세요.'],
  ['احمِ نفسك الأول (قفازات أو ابعد عن الرشاش)، وابعد المصاب عن مصدر المادة لو ده آمن.', 'Protect yourself first (gloves, stay out of the spray) and move them away from the source if that is safe.', 'Schütze dich zuerst (Handschuhe, weg vom Sprühnebel) und bringe die Person in Sicherheit, wenn es sicher ist.', 'Proteggiti prima (guanti, fuori dallo spruzzo) e allontana la persona dalla fonte se è sicuro.', '먼저 자신을 보호하고(장갑, 분사 범위 밖), 안전하다면 부상자를 물질에서 떼어내세요.'],
  ['لو المادة مسحوق جاف: أزل البقايا الظاهرة بفرشاة جافة بحذر قبل الغسل، من غير ما تلمسها.', 'Dry powder: brush away the visible residue with a dry brush before washing, without touching it.', 'Trockenpulver: sichtbare Reste vor dem Waschen vorsichtig mit trockener Bürste abstreifen, ohne Berührung.', 'Polvere secca: spazza via i residui visibili con spazzola asciutta prima di lavare, senza toccarli.', '건조 분말은 씻기 전에 마른 솔로 조심히 털어내되 직접 만지지 마세요.'],
  ['اغسل بماء جاري بكمية وفيرة لمدة 20 دقيقة، واتبع تعليمات الطوارئ الخاصة بالمادة لو معروفة.', 'Rinse with plenty of running water for 20 minutes, and follow the substance’s emergency instructions if known.', '20 Minuten mit viel fließendem Wasser spülen, Notfallhinweise des Stoffs befolgen, wenn bekannt.', 'Sciacqua con molta acqua corrente per 20 minuti e segui le istruzioni d’emergenza della sostanza se note.', '흐르는 물로 20분간 충분히 씻고, 알려진 경우 물질의 응급 지침을 따르세요.'],
  ['اطلب الإسعاف وقول اسم المادة أو خد العبوة معاك للمستشفى.', 'Call an ambulance, name the substance or take the container with you to hospital.', 'Notruf, Stoffname nennen oder die Packung ins Krankenhaus mitnehmen.', 'Chiama i soccorsi e indica il nome della sostanza o porta la confezione in ospedale.', '신고하고 물질 이름을 알리거나 용기를 함께 병원에 가져가세요.'],
  ['ممنوع تعادل حمض بقلوي أو العكس — التفاعل بيزود الإصابة.', 'Never neutralise an acid with a base or the reverse — the reaction worsens the injury.', 'Säure nie mit Base neutralisieren (oder umgekehrt) — die Reaktion verschlimmert die Verletzung.', 'Non neutralizzare un acido con una base o viceversa — la reazione peggiora la lesione.', '산을 염기로, 염기를 산으로 중화하지 마세요 — 반응이 부상을 악화시킵니다.'],
  ['ما تستخدمش مياه على مواد تتفاعل مع الماء قبل ما تتأكد من نوع المادة.', 'Do not use water on substances that react with it before you know what it is.', 'Kein Wasser auf Stoffe, die mit Wasser reagieren, bevor der Stoff klar ist.', 'Non usare acqua su sostanze che reagiscono con essa prima di sapere cosa sono.', '물과 반응하는 물질인지 확인하기 전에는 물을 붓지 마세요.'],
  ['ما تدعكش المكان بعنف ولا تغطيه بضماد ضاغط.', 'Do not rub the area hard or wrap it tightly.', 'Nicht kräftig reiben und nicht fest verbinden.', 'Non strofinare con forza e non fasciare stretto.', '세게 문지르거나 압박 붕대로 감지 마세요.'],
  ['خد علبة المادة أو صورتها معاك — بتسرّع العلاج في المستشفى.', 'Take the container or a photo of it with you — it speeds up treatment at the hospital.', 'Nimm die Packung oder ein Foto mit — das beschleunigt die Behandlung.', 'Porta la confezione o una foto — velocizza il trattamento.', '용기나 사진을 가져가세요 — 치료가 빨라집니다.'],

  ['حادث طريق وإصابات', 'Road crash with injuries', 'Verkehrsunfall mit Verletzten', 'Incidente stradale con feriti', '부상자가 있는 교통사고'],
  ['أمّن المكان الأول — الشجاعة من غير أمان بتعمل حادثة تانية.', 'Secure the scene first — courage without safety causes a second crash.', 'Sichere zuerst die Stelle — Mut ohne Sicherheit erzeugt einen zweiten Unfall.', 'Metti in sicurezza la scena — il coraggio senza sicurezza causa un secondo incidente.', '먼저 현장을 안전하게 하세요 — 안전 없는 용기는 2차 사고를 만듭니다.'],
  ['شغّل الفلاشر، والبس السترة العاكسة لو موجودة، وحط المثلث بعيد ورا العربية.', 'Switch on the hazard lights, wear a reflective vest if you have one, and place the triangle well behind the car.', 'Warnblinker an, Warnweste anziehen, Warndreieck weit hinter dem Auto aufstellen.', 'Accendi le quattro frecce, indossa il giubbotto riflettente e metti il triangolo dietro l’auto.', '비상등을 켜고 반사 조끼를 입고, 삼각대를 차 뒤 멀리 세우세요.'],
  ['اتصل بالإسعاف 123 وقول عدد المصابين ونوع الإصابة والمكان بدقة.', 'Call ambulance 123 and give the number of casualties, the type of injuries and the exact location.', 'Rufe 123 und nenne Zahl der Verletzten, Art der Verletzungen und den genauen Ort.', 'Chiama il 123 e indica numero dei feriti, tipo di lesioni e luogo esatto.', '구급 123에 부상자 수, 부상 종류, 정확한 위치를 알리세요.'],
  ['سيب المصاب في وضعه، وثبّت رأسه بإيديك لو لازم، وحافظ على دفء جسمه.', 'Leave the casualty in position, hold the head steady with your hands if needed, and keep them warm.', 'Lass die Person in ihrer Lage, halte den Kopf bei Bedarf mit den Händen, halte sie warm.', 'Lascia il ferito com’è, tienigli la testa ferma con le mani se serve e mantienilo al caldo.', '부상자를 그대로 두고 필요하면 손으로 머리를 고정하며 체온을 유지하세요.'],
  ['لو فيه نزيف: اضغط على الجرح بقماشة نظيفة بضغط قوي ومستمر، وما تشيلهاش لو اتشبعت.', 'Bleeding: press a clean cloth firmly and steadily on the wound, and do not remove it if it soaks through.', 'Bei Blutung: sauberes Tuch fest und dauerhaft aufdrücken, bei Durchbluten nicht entfernen.', 'Se sanguina: premi una garza pulita con forza e continuità, senza toglierla se si imbeve.', '출혈 시 깨끗한 천으로 강하게 계속 누르고, 젖어도 떼지 마세요.'],
  ['ما تحركش مصاب بشبهة إصابة في الرقبة أو العمود الفقري إلا لو فيه خطر مباشر زي حريق.', 'Do not move a casualty with a suspected neck or spine injury unless there is immediate danger such as fire.', 'Nicht bewegen bei Verdacht auf Hals- oder Wirbelsäulenverletzung, außer bei unmittelbarer Gefahr wie Feuer.', 'Non spostare un ferito con sospetta lesione a collo o colonna, salvo pericolo immediato come un incendio.', '화재 같은 즉각적 위험이 아니라면 목·척추 손상 의심 부상자를 움직이지 마세요.'],
  ['ما تقفش في مسار السيارات من غير ما تأمّن نفسك.', 'Do not stand in the traffic lane without securing yourself first.', 'Steh nicht auf der Fahrspur, ohne dich abzusichern.', 'Non stare nella corsia senza esserti messo in sicurezza.', '자신을 안전하게 하지 않은 채 차로에 서 있지 마세요.'],
  ['ما تديش المصاب أكل أو شرب.', 'Do not give the casualty food or drink.', 'Gib keine Nahrung oder Getränke.', 'Non dare cibo né bevande.', '부상자에게 음식이나 음료를 주지 마세요.'],
  ['المصاب اللي شكله كويس ممكن يكون عنده نزيف داخلي — التقييم الطبي لازم.', 'A casualty who looks fine may have internal bleeding — a medical check is needed.', 'Wer gut aussieht, kann innere Blutungen haben — ärztlich abklären.', 'Chi sembra stare bene può avere emorragie interne — serve una valutazione medica.', '괜찮아 보여도 내부 출혈이 있을 수 있습니다 — 의료 평가가 필요합니다.'],

  ['تسرب غاز في البيت', 'Gas leak at home', 'Gasleck zu Hause', 'Fuga di gas in casa', '가정 내 가스 누출'],
  ['ما تدوسش على أي مفتاح — شرارة زرار النور كفاية.', 'Do not touch any switch — the spark from a light switch is enough.', 'Keinen Schalter betätigen — der Funke eines Lichtschalters genügt.', 'Non toccare nessun interruttore — la scintilla di un pulsante basta.', '어떤 스위치도 누르지 마세요 — 전등 스위치의 불꽃으로 충분합니다.'],
  ['افتح الشبابيك والباب بهدوء، واقفل محبس الغاز لو تقدر من غير ما تشغّل أي حاجة.', 'Open the windows and door calmly, and close the gas valve if you can without switching anything on.', 'Fenster und Tür ruhig öffnen, Gasventil schließen, wenn möglich, ohne etwas einzuschalten.', 'Apri finestre e porta con calma e chiudi la valvola del gas se puoi, senza accendere nulla.', '조용히 창문과 문을 열고, 아무것도 켜지 않은 채 가능하면 가스 밸브를 잠그세요.'],
  ['اخرج انت وكل اللي معاك، واترك المكان مفتوح للتهوية.', 'Get yourself and everyone out, and leave the place open to ventilate.', 'Verlasse mit allen den Raum und lass ihn zum Lüften offen.', 'Esci con tutti e lascia il luogo aperto per ventilare.', '모두 밖으로 나가고 환기를 위해 문을 열어 두세요.'],
  ['من بره المكان: اتصل بالمطافئ 180 وشركة الغاز، وقول العنوان بوضوح.', 'From outside: call fire 180 and the gas company, and give the address clearly.', 'Von draußen: 180 und den Gasversorger rufen, Adresse klar nennen.', 'Da fuori: chiama il 180 e il fornitore del gas, indica l’indirizzo.', '밖에서 소방 180과 가스 회사에 연락하고 주소를 정확히 알리세요.'],
  ['لو فيه حريق: أبعد، وما تدخلش، واتصل بالحماية المدنية.', 'If there is a fire: get away, do not go in, and call the civil defence.', 'Bei Feuer: wegbleiben, nicht hineingehen, die Feuerwehr rufen.', 'Se c’è un incendio: allontanati, non entrare e chiama i vigili del fuoco.', '불이 났다면 멀리 떨어지고 들어가지 말며 소방에 신고하세요.'],
  ['ممنوع تشغّل أو تطفي نور أو أي جهاز كهربائي جوه المكان.', 'Never switch lights or any electrical device on or off inside.', 'Im Raum kein Licht und kein Gerät ein- oder ausschalten.', 'Non accendere né spegnere luci o apparecchi dentro il locale.', '실내에서 전등이나 전기 기기를 켜거나 끄지 마세요.'],
  ['ممنوع ولاعة أو شرارة أو مكالمة بالموبايل جوه المكان — اتصل من بره.', 'No lighter, spark or phone call inside — call from outside.', 'Kein Feuerzeug, kein Funke, kein Telefonat drinnen — von draußen anrufen.', 'Niente accendini, scintille o telefonate dentro — chiama da fuori.', '실내에서 라이터·불꽃·통화 금지 — 밖에서 연락하세요.'],
  ['ما ترجعش للمكان قبل ما المتخصصين يقولوا إنه آمن.', 'Do not go back until the specialists say it is safe.', 'Nicht zurückkehren, bevor Fachleute es für sicher erklären.', 'Non rientrare finché gli esperti non dicono che è sicuro.', '전문가가 안전하다고 할 때까지 돌아가지 마세요.'],
  ['الغاز بيتجمع في الأماكن الواطية — ما تقفش في المطبخ أو الحمام تدوّر على المصدر.', 'Gas collects in low places — do not stand in the kitchen or bathroom searching for the source.', 'Gas sammelt sich unten — nicht in Küche oder Bad nach der Quelle suchen.', 'Il gas si accumula in basso — non stare in cucina o in bagno a cercare la fonte.', '가스는 낮은 곳에 고입니다 — 주방이나 욕실에서 원인을 찾지 마세요.'],
]
for (const row of TIPS_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── رصد الكوارث القريبة ─────────────────────────────────
const DISASTER_ROWS = [
  ['الكوارث', 'Disasters', 'Katastrophen', 'Calamità', '재난'],
  ['رصد الكوارث القريبة', 'Nearby disaster watch', 'Katastrophen in der Nähe', 'Monitoraggio calamità vicine', '주변 재난 감시'],
  ['أول ما كارثة تتسجل حواليك، التطبيق بيحدد بعدك عنها ويبلّغ الفريق كله — من غير استدعاء.', 'The moment a disaster is reported near you, the app measures how far it is and alerts the whole team — without anyone calling an alert.', 'Sobald in deiner Nähe eine Katastrophe gemeldet wird, misst die App die Entfernung und alarmiert das ganze Team — ohne Notruf.', 'Appena viene segnalata una calamità vicino a te, l’app misura la distanza e avvisa tutta la squadra — senza allarme.', '근처에 재난이 접수되면 앱이 거리를 계산해 팀 전체에 알립니다 — 호출 없이도요.'],
  ['{n} نشطة', '{n} active', '{n} aktiv', '{n} attive', '{n}건 진행 중'],
  ['بحدد موقعك تلقائيًا…', 'Locating you automatically…', 'Standort wird automatisch ermittelt…', 'Rilevamento automatico della posizione…', '자동으로 위치 확인 중…'],
  ['موقعك اتحدد تلقائيًا', 'Your location was set automatically', 'Standort automatisch ermittelt', 'Posizione rilevata automaticamente', '위치가 자동으로 확인되었습니다'],
  ['مش قادر أحدد موقعك', 'Could not get your location', 'Standort nicht ermittelbar', 'Impossibile rilevare la posizione', '위치를 확인할 수 없습니다'],
  ['على الجهاز ده', 'on this device', 'auf diesem Gerät', 'su questo dispositivo', '이 기기에서'],
  ['من غير إذن الموقع ما نقدرش نقول تبعد قد إيه عن أي كارثة. اسمح للموقع من المتصفح.', 'Without location permission we cannot tell how far you are from a disaster. Allow location in the browser.', 'Ohne Standortfreigabe können wir nicht sagen, wie weit du von einer Katastrophe entfernt bist. Erlaube den Standort im Browser.', 'Senza il permesso della posizione non possiamo dire quanto sei lontano da una calamità. Consenti la posizione nel browser.', '위치 권한이 없으면 재난과의 거리를 알 수 없습니다. 브라우저에서 위치를 허용하세요.'],
  ['ثانية واحدة — GPS بيقرأ نقطتك.', 'One moment — GPS is reading your position.', 'Einen Moment — GPS liest deine Position.', 'Un momento — il GPS sta leggendo la posizione.', '잠시만요 — GPS가 위치를 읽는 중입니다.'],
  ['أنت جوه نطاق خطر {t}', 'You are inside the danger zone for {t}', 'Du bist im Gefahrenbereich: {t}', 'Sei nella zona di pericolo: {t}', '{t} 위험 범위 안에 있습니다'],
  ['حدّد', 'Locate', 'Ortung', 'Localizza', '위치 확인'],
  ['أبلغ عن كارثة', 'Report a disaster', 'Katastrophe melden', 'Segnala una calamità', '재난 신고'],
  ['الموقع بيتحدد تلقائي والتنبيه بيوصل الفريق كله في لحظتها.', 'The location is taken automatically and the whole team is alerted instantly.', 'Der Standort wird automatisch übernommen und das ganze Team sofort alarmiert.', 'La posizione viene rilevata automaticamente e tutta la squadra è avvisata subito.', '위치는 자동으로 잡히고 팀 전체에 즉시 알림이 갑니다.'],
  ['شوفها على الخريطة', 'See it on the map', 'Auf der Karte ansehen', 'Vedila sulla mappa', '지도에서 보기'],
  ['مواقع الكوارث النشطة ظاهرة على خريطة الفريق.', 'Active disaster locations show on the team map.', 'Aktive Katastrophenorte erscheinen auf der Teamkarte.', 'Le calamità attive compaiono sulla mappa della squadra.', '진행 중인 재난 위치가 팀 지도에 표시됩니다.'],
  ['بلاغ كارثة قريبة منك', 'Report a disaster near you', 'Katastrophe in deiner Nähe melden', 'Segnala una calamità vicino a te', '내 주변 재난 신고'],
  ['الموقع بيتحدد تلقائي وقت الإرسال — مش محتاج تكتب عنوان.', 'Your location is taken automatically when you send — no address to type.', 'Der Standort wird beim Senden automatisch übernommen — keine Adresse nötig.', 'La posizione viene presa automaticamente all’invio — nessun indirizzo da scrivere.', '보낼 때 위치가 자동으로 잡힙니다 — 주소를 쓸 필요가 없습니다.'],
  ['نوع الكارثة', 'Disaster type', 'Art der Katastrophe', 'Tipo di calamità', '재난 유형'],
  ['درجة الخطر', 'Danger level', 'Gefahrenstufe', 'Livello di pericolo', '위험 등급'],
  ['نطاق الخطر', 'Danger radius', 'Gefahrenradius', 'Raggio di pericolo', '위험 반경'],
  ['اللي جواه بيوصله تنبيه', 'anyone inside gets an alert', 'wer drinnen ist, wird alarmiert', 'chi è dentro riceve l’avviso', '범위 안에 있으면 알림을 받습니다'],
  ['تفاصيل إضافية (اختياري) — مثلًا: دخان كثيف قرب المدخل', 'Extra details (optional) — e.g. heavy smoke near the entrance', 'Zusätzliche Details (optional) — z. B. dichter Rauch am Eingang', 'Dettagli aggiuntivi (facoltativo) — es. fumo denso all’ingresso', '추가 정보(선택) — 예: 입구 근처 짙은 연기'],
  ['جاري الإرسال…', 'Sending…', 'Wird gesendet…', 'Invio…', '전송 중…'],
  ['أرسل التنبيه للجميع', 'Alert everyone', 'Alle alarmieren', 'Avvisa tutti', '모두에게 알리기'],
  ['محتاجين موقعك عشان البلاغ يطلع بإحداثيات — اسمح للموقع من المتصفح وجرّب تاني.', 'We need your location so the report carries coordinates — allow location in the browser and try again.', 'Wir brauchen deinen Standort, damit die Meldung Koordinaten hat — erlaube den Standort im Browser und versuche es erneut.', 'Serve la tua posizione per inviare coordinate — consenti la posizione nel browser e riprova.', '좌표와 함께 신고하려면 위치가 필요합니다 — 브라우저에서 위치를 허용하고 다시 시도하세요.'],
  ['مفيش شبكة — البلاغ اتحفظ على جهازك وهيتصعّد أول ما الشبكة ترجع', 'No connection — the report is saved on your phone and goes out when the network is back', 'Keine Verbindung — die Meldung ist auf dem Handy gespeichert und geht raus, sobald das Netz zurück ist', 'Nessuna connessione — la segnalazione è salvata sul telefono e partirà quando torna la rete', '연결 없음 — 신고가 기기에 저장되었고 네트워크가 돌아오면 전송됩니다'],
  ['تم إرسال البلاغ — الفريق كله اتنبّه', 'Report sent — the whole team was alerted', 'Meldung gesendet — das ganze Team wurde alarmiert', 'Segnalazione inviata — tutta la squadra è stata avvisata', '신고가 전송되었습니다 — 팀 전체에 알림이 갔습니다'],
  ['تنبيه كارثة قريبة', 'Nearby disaster alert', 'Katastrophenalarm in der Nähe', 'Allarme calamità vicina', '주변 재난 경보'],
  ['نطاق {d}', 'radius {d}', 'Radius {d}', 'raggio {d}', '반경 {d}'],
  ['تعذر إرسال البلاغ — تأكد من الاتصال وجرّب تاني', 'Could not send the report — check your connection and try again', 'Meldung nicht gesendet — Verbindung prüfen und erneut versuchen', 'Invio non riuscito — controlla la connessione e riprova', '신고를 보내지 못했습니다 — 연결을 확인하고 다시 시도하세요'],
  ['تقفل البلاغ؟ مش هيظهر كخطر نشط عند الفريق.', 'Close the report? It stops showing as an active danger to the team.', 'Meldung schließen? Sie erscheint dann nicht mehr als aktive Gefahr.', 'Chiudere la segnalazione? Non apparirà più come pericolo attivo.', '신고를 종료할까요? 팀에 더 이상 진행 중인 위험으로 표시되지 않습니다.'],
  ['تم إغلاق البلاغ', 'Report closed', 'Meldung geschlossen', 'Segnalazione chiusa', '신고가 종료되었습니다'],
  ['تعذر إغلاق البلاغ — مسموح للمسؤول أو صاحب البلاغ فقط', 'Could not close it — only the admin or the reporter can', 'Schließen nicht erlaubt — nur Admin oder Melder', 'Chiusura non consentita — solo admin o chi ha segnalato', '종료할 수 없습니다 — 관리자나 신고자만 가능합니다'],
  ['كوارث نشطة حواليك', 'Active disasters near you', 'Aktive Katastrophen in deiner Nähe', 'Calamità attive vicino a te', '주변 진행 중 재난'],
  ['مفيش كوارث مسجلة حواليك دلوقتي.', 'No disasters reported near you right now.', 'Derzeit keine Katastrophen in deiner Nähe gemeldet.', 'Nessuna calamità segnalata vicino a te al momento.', '지금은 주변에 접수된 재난이 없습니다.'],
  ['لو شفت حاجة، التبليغ بياخد ثانية — والموقع بيتحدد لوحده.', 'If you see something, reporting takes a second — and the location is set for you.', 'Wenn du etwas siehst: Melden dauert eine Sekunde — der Standort wird automatisch gesetzt.', 'Se vedi qualcosa, segnalarlo richiede un secondo — la posizione si imposta da sola.', '무언가 보이면 신고는 1초면 됩니다 — 위치는 자동으로 잡힙니다.'],
  ['على بعد {d}', '{d} away', '{d} entfernt', 'a {d}', '{d} 거리'],
  ['{n} عضو جوه النطاق', '{n} members inside', '{n} Mitglieder im Bereich', '{n} membri nel raggio', '{n}명이 범위 안에 있음'],
  ['أنت جوه نطاق الخطر — ابعد واتبع تعليمات السلامة.', 'You are inside the danger zone — move away and follow safety instructions.', 'Du bist im Gefahrenbereich — entferne dich und befolge die Sicherheitshinweise.', 'Sei nella zona di pericolo — allontanati e segui le istruzioni di sicurezza.', '위험 범위 안에 있습니다 — 벗어나 안전 지침을 따르세요.'],
  ['افتح على الخريطة', 'Open on the map', 'Auf der Karte öffnen', 'Apri sulla mappa', '지도에서 열기'],
  ['أنهيت الخطر', 'Danger is over', 'Gefahr vorbei', 'Pericolo finito', '위험 종료'],
  ['بلّغ: {n}', 'Reported by {n}', 'Gemeldet von {n}', 'Segnalato da {n}', '신고자: {n}'],
  ['سجل الكوارث', 'Disaster log', 'Katastrophenprotokoll', 'Registro calamità', '재난 기록'],
  ['مفيش سجل بعد.', 'No log yet.', 'Noch kein Protokoll.', 'Nessun registro.', '기록이 없습니다.'],
  ['اتقفل', 'Closed', 'Geschlossen', 'Chiusa', '종료됨'],
  ['قفل تلقائي', 'Auto-closed', 'Automatisch geschlossen', 'Chiusa automaticamente', '자동 종료'],
  ['إزاي الرصد بيشتغل', 'How the watch works', 'Wie die Überwachung funktioniert', 'Come funziona il monitoraggio', '감시 작동 방식'],
  ['التطبيق مش متصل بحساسات أو إنذارات رسمية — الرصد بيحصل لما عضو من الفريق يبلّغ. بعدها التطبيق بيحدد الموقع تلقائي، بيحسب بعد كل عضو عن الكارثة، وبيبلّغ اللي جوه النطاق على طول.', 'The app is not connected to sensors or official warning systems — the watch starts when a teammate reports. The app then takes the location automatically, works out every member’s distance, and alerts whoever is inside the radius at once.', 'Die App ist nicht mit Sensoren oder offiziellen Warnsystemen verbunden — die Überwachung beginnt, wenn ein Teammitglied meldet. Danach übernimmt die App den Standort automatisch, berechnet die Entfernung jedes Mitglieds und alarmiert sofort alle im Radius.', 'L’app non è collegata a sensori o sistemi di allerta ufficiali — il monitoraggio parte quando un membro della squadra segnala. Poi l’app rileva la posizione, calcola la distanza di ogni membro e avvisa subito chi è nel raggio.', '앱은 센서나 공식 경보 시스템에 연결되어 있지 않습니다 — 감시는 팀원이 신고할 때 시작됩니다. 이후 앱이 위치를 자동으로 잡고, 각 구성원과의 거리를 계산해 반경 안에 있는 사람에게 즉시 알립니다.'],
  ['البلاغ بيحتاج شبكة وقت الإرسال. التنبيه بيوصل حتى والتطبيق مقفول لو التنبيهات مفعّلة على الموبايل.', 'Sending a report needs a connection. Alerts still arrive with the app closed if notifications are enabled on the phone.', 'Das Melden braucht eine Verbindung. Alarme kommen auch bei geschlossener App an, wenn Benachrichtigungen aktiviert sind.', 'L’invio richiede una connessione. Gli avvisi arrivano anche ad app chiusa se le notifiche sono attive sul telefono.', '신고 전송에는 연결이 필요합니다. 휴대폰에서 알림이 켜져 있으면 앱이 닫혀 있어도 경보가 도착합니다.'],
  ['كارثة', 'Disaster', 'Katastrophe', 'Calamità', '재난'],
  ['كارثة مسجلة في نطاق قريب منك', 'A disaster is reported inside your area', 'Eine Katastrophe wurde in deiner Nähe gemeldet', 'Una calamità è segnalata vicino a te', '주변에 재난이 접수되었습니다'],
  ['أنا بعيد عن الخطر', 'I am clear of the danger', 'Ich bin außer Gefahr', 'Sono fuori pericolo', '위험에서 벗어났습니다'],
  ['شوف التفاصيل والخريطة', 'See details and map', 'Details und Karte', 'Dettagli e mappa', '상세 정보와 지도'],
  ['شوف التفاصيل', 'See details', 'Details ansehen', 'Vedi dettagli', '상세 보기'],
  ['إذن الموقع مقفول — التنبيه ده محسوب على آخر موقع معروف عندنا.', 'Location permission is off — this alert is based on the last known position.', 'Standortfreigabe ist aus — dieser Alarm basiert auf der letzten bekannten Position.', 'Permesso posizione disattivato — questo avviso si basa sull’ultima posizione nota.', '위치 권한이 꺼져 있습니다 — 마지막으로 알려진 위치를 기준으로 한 경보입니다.'],
  ['ابعد عن المكان فورًا ولا تعتمد على الرقم وحده — الموقع تقريبي.', 'Move away now and do not rely on the number alone — the position is approximate.', 'Entferne dich sofort und verlass dich nicht nur auf die Zahl — der Standort ist ungefähr.', 'Allontanati subito e non fidarti solo del numero — la posizione è approssimativa.', '즉시 벗어나세요. 숫자만 믿지 마세요 — 위치는 근사값입니다.'],
  ['كارثة حواليك؟ بلّغ بضغطة — الموقع بيتحدد تلقائي والتنبيه بيوصل كل الفريق.', 'Disaster near you? Report it in one tap — the location is automatic and every teammate is alerted.', 'Katastrophe in deiner Nähe? Ein Tipp genügt — der Standort kommt automatisch und das ganze Team wird alarmiert.', 'Calamità vicino a te? Segnala con un tocco — la posizione è automatica e tutta la squadra è avvisata.', '주변에 재난이 있나요? 한 번만 누르세요 — 위치는 자동이고 팀 전체에 알림이 갑니다.'],

  // ── أنواع الكوارث ──
  ['انفجار', 'Explosion', 'Explosion', 'Esplosione', '폭발'],
  ['تسرب غاز', 'Gas leak', 'Gasleck', 'Fuga di gas', '가스 누출'],
  ['تسرب مواد كيميائية', 'Chemical spill', 'Chemikalienaustritt', 'Sversamento chimico', '화학물질 유출'],
  ['انهيار مبنى', 'Building collapse', 'Gebäudeeinsturz', 'Crollo di un edificio', '건물 붕괴'],
  ['فيضان / سيل', 'Flood', 'Überschwemung', 'Alluvione', '홍수'],
  ['زلزال', 'Earthquake', 'Erdbeben', 'Terremoto', '지진'],
  ['عاصفة قوية', 'Severe storm', 'Schwerer Sturm', 'Forte tempesta', '강풍·폭풍'],
  ['حادث كبير على الطريق', 'Major road crash', 'Schwerer Verkehrsunfall', 'Incidente grave', '대형 교통사고'],
  ['خطر كهربائي', 'Electrical hazard', 'Stromgefahr', 'Pericolo elettrico', '전기 위험'],
  ['تهديد أمني', 'Security threat', 'Sicherheitsbedrohung', 'Minaccia alla sicurezza', '보안 위협'],
  ['كارثة أخرى', 'Other disaster', 'Andere Katastrophe', 'Altra calamità', '기타 재난'],

  // ── درجات الخطر ──
  ['خطر مباشر', 'Immediate danger', 'Unmittelbare Gefahr', 'Pericolo immediato', '즉각적 위험'],
  ['خطر محتمل', 'Possible danger', 'Mögliche Gefahr', 'Pericolo possibile', '잠재적 위험'],
  ['متابعة فقط', 'Monitor only', 'Nur beobachten', 'Solo monitoraggio', '관찰만'],
]
for (const row of DISASTER_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── التثبيت على الآيفون والأندرويد ───────────────────────
const PLATFORM_ROWS = [
  ['التطبيق بيشتغل على الآيفون والأندرويد', 'The app runs on iPhone and Android', 'Die App läuft auf iPhone und Android', 'L’app funziona su iPhone e Android', '앱은 아이폰과 안드로이드에서 작동합니다'],
  ['التطبيق متثبّت على الجهاز ده — افتحه من الأيقونة عشان التنبيهات تشتغل.', 'The app is installed on this device — open it from its icon so notifications work.', 'Die App ist auf diesem Gerät installiert — öffne sie über das Symbol, damit Benachrichtigungen funktionieren.', 'L’app è installata su questo dispositivo — aprila dall’icona per ricevere le notifiche.', '이 기기에 앱이 설치되어 있습니다 — 알림을 받으려면 아이콘으로 여세요.'],
  ['اختار جهازك واتبع خطوتين — وبعدها التطبيق بيفتح من غير متصفح.', 'Pick your device and follow the steps — then the app opens without the browser.', 'Wähle dein Gerät und folge den Schritten — danach öffnet sich die App ohne Browser.', 'Scegli il tuo dispositivo e segui i passaggi — poi l’app si apre senza browser.', '기기를 선택하고 단계를 따르세요 — 이후에는 브라우저 없이 앱이 열립니다.'],
  ['الآيفون', 'iPhone', 'iPhone', 'iPhone', '아이폰'],
  ['الأندرويد', 'Android', 'Android', 'Android', '안드로이드'],
  ['تثبيت على الأندرويد', 'Install on Android', 'Auf Android installieren', 'Installa su Android', '안드로이드에 설치'],
  ['افتح رابط التطبيق في متصفح كروم على الموبايل.', 'Open the app link in Chrome on your phone.', 'Öffne den App-Link in Chrome auf dem Handy.', 'Apri il link dell’app in Chrome sul telefono.', '휴대폰 크롬에서 앱 링크를 여세요.'],
  ['من قائمة المتصفح (⋮) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».', 'From the browser menu (⋮) choose “Install app” or “Add to Home screen”.', 'Im Browsermenü (⋮) „App installieren“ oder „Zum Home-Bildschirm“ wählen.', 'Dal menu del browser (⋮) scegli “Installa app” o “Aggiungi alla schermata Home”.', '브라우저 메뉴(⋮)에서 “앱 설치” 또는 “홈 화면에 추가”를 선택하세요.'],
  ['افتح التطبيق من الأيقونة اللي ظهرت على الشاشة، وفعّل التنبيهات من جوه التطبيق.', 'Open the app from the icon on your screen, then turn notifications on inside the app.', 'Öffne die App über das Symbol auf dem Bildschirm und aktiviere die Benachrichtigungen in der App.', 'Apri l’app dall’icona sullo schermo e attiva le notifiche dentro l’app.', '화면의 아이콘으로 앱을 열고, 앱 안에서 알림을 켜세요.'],
  ['ثبّت التطبيق دلوقتي', 'Install the app now', 'App jetzt installieren', 'Installa l’app ora', '지금 앱 설치'],
  ['قفلت نافذة التثبيت — تقدر تجرّب تاني من قائمة المتصفح.', 'You closed the install prompt — you can try again from the browser menu.', 'Du hast die Installation geschlossen — im Browsermenü erneut möglich.', 'Hai chiuso la finestra di installazione — puoi riprovare dal menu del browser.', '설치 창을 닫았습니다 — 브라우저 메뉴에서 다시 시도할 수 있습니다.'],
  ['متصفحك مش سايب زرار تثبيت — من قائمة المتصفح (⋮) اختار «تثبيت التطبيق».', 'Your browser did not offer an install button — choose “Install app” from the (⋮) menu.', 'Dein Browser bietet keinen Installationsbutton — im Menü (⋮) „App installieren“ wählen.', 'Il browser non offre il pulsante di installazione — scegli “Installa app” dal menu (⋮).', '브라우저가 설치 버튼을 제공하지 않습니다 — (⋮) 메뉴에서 “앱 설치”를 선택하세요.'],
  ['تعذر فتح نافذة التثبيت — جرّب من قائمة المتصفح.', 'Could not open the install prompt — try from the browser menu.', 'Installationsfenster konnte nicht geöffnet werden — über das Browsermenü versuchen.', 'Impossibile aprire l’installazione — prova dal menu del browser.', '설치 창을 열 수 없습니다 — 브라우저 메뉴에서 시도하세요.'],
  ['التنبيهات على الأندرويد بتشتغل والتطبيق مفتوح في المتصفح، وبتفضل تشتغل بعد التثبيت — التثبيت بس بيخليه أسرع وأثبت.', 'On Android notifications work in the browser too and keep working after install — installing just makes them faster and steadier.', 'Auf Android funktionieren Benachrichtigungen auch im Browser und weiter nach der Installation — die Installation macht sie nur schneller und stabiler.', 'Su Android le notifiche funzionano anche nel browser e continuano dopo l’installazione — installare le rende solo più rapide e stabili.', '안드로이드에서는 브라우저에서도 알림이 작동하고 설치 후에도 유지됩니다 — 설치하면 더 빠르고 안정적입니다.'],
]
for (const row of PLATFORM_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

const INSTALL_EXTRA = [
  ['مش متثبّت — ثبّته عشان يفتح من غير متصفح', 'Not installed — install it so it opens without the browser', 'Nicht installiert — installieren, damit es ohne Browser öffnet', 'Non installata — installala per aprirla senza browser', '설치되지 않음 — 브라우저 없이 열려면 설치하세요'],
  ['الموقع متسجل', 'Location set', 'Standort gesetzt', 'Posizione rilevata', '위치 확인됨'],
]
for (const row of INSTALL_EXTRA) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── استدعاء خاص حسب المنطقة ─────────────────────────────
const AREA_ROWS = [
  ['استدعاء خاص', 'Area call', 'Bereichsruf', 'Allarme di zona', '지역 호출'],
  ['استدعاء حسب المنطقة — اللي جوه المنطقة يوصلهم التنبيه الأول، وبعدها باقي الفريق.', 'An area call — the members inside that area are notified first, the rest of the team after.', 'Ein Bereichsruf — zuerst werden die Mitglieder im Bereich alarmiert, danach der Rest des Teams.', 'Un allarme di zona — prima i membri dell’area, poi il resto della squadra.', '지역 호출 — 해당 구역 구성원에게 먼저, 그다음 나머지 팀에게 알립니다.'],
  ['حسب المنطقة — اللي جوه المنطقة يوصلهم التنبيه الأول، وبعدها باقي الفريق.', 'By area — the members inside are notified first, the rest of the team after.', 'Nach Bereich — zuerst die Mitglieder im Bereich, danach der Rest des Teams.', 'Per zona — prima chi è nell’area, poi il resto della squadra.', '구역 기준 — 구역 안의 구성원에게 먼저, 그다음 나머지 팀에게.'],
  ['بحدد موقعك…', 'Locating you…', 'Standort wird ermittelt…', 'Rilevo la posizione…', '위치 확인 중…'],
  ['أنت جوه {a}', 'You are inside {a}', 'Du bist in {a}', 'Sei dentro {a}', '{a} 안에 있습니다'],
  ['مش جوه أي منطقة محددة', 'Not inside any defined area', 'In keinem definierten Bereich', 'Non sei in nessuna area definita', '지정된 구역 안에 없습니다'],
  ['من غير إذن الموقع مش هنعرف تحدد منطقتك — اسمح للموقع من المتصفح.', 'Without location permission we cannot place you in an area — allow location in the browser.', 'Ohne Standortfreigabe können wir dich keinem Bereich zuordnen — erlaube den Standort im Browser.', 'Senza il permesso della posizione non possiamo assegnarti a un’area — consenti la posizione nel browser.', '위치 권한이 없으면 구역을 지정할 수 없습니다 — 브라우저에서 위치를 허용하세요.'],
  ['لو حصل خطر في المنطقة دي، أنت أول اللي هيوصله التنبيه.', 'If something happens in this area, you are notified first.', 'Wenn in diesem Bereich etwas passiert, wirst du zuerst alarmiert.', 'Se succede qualcosa in quest’area, sei il primo a essere avvisato.', '이 구역에 위험이 발생하면 가장 먼저 알림을 받습니다.'],
  ['المسؤول بيحدد المناطق — ومنطقتك بتتحسب من موقعك أو بتعيين منه.', 'The admin defines the areas — yours is worked out from your location or assigned by them.', 'Der Admin legt die Bereiche fest — deiner ergibt sich aus deinem Standort oder wird zugewiesen.', 'L’admin definisce le aree — la tua deriva dalla posizione o viene assegnata.', '관리자가 구역을 정합니다 — 내 구역은 위치로 계산되거나 지정됩니다.'],
  ['أضف منطقة', 'Add area', 'Bereich hinzufügen', 'Aggiungi area', '구역 추가'],
  ['مركز المنطقة بيتسجل من موقعك دلوقتي — وانت تحدد اسمها ونطاقها.', 'The area centre is taken from your current location — you choose its name and radius.', 'Das Zentrum kommt von deinem aktuellen Standort — Name und Radius wählst du.', 'Il centro viene preso dalla tua posizione attuale — tu scegli nome e raggio.', '구역 중심은 현재 위치로 잡히고, 이름과 반경은 직접 정합니다.'],
  ['منطقة جديدة', 'New area', 'Neuer Bereich', 'Nuova area', '새 구역'],
  ['اسم المنطقة — مثال: وسط البلد', 'Area name — e.g. Downtown', 'Bereichsname — z. B. Innenstadt', 'Nome area — es. Centro', '구역 이름 — 예: 시내'],
  ['نطاق المنطقة', 'Area radius', 'Bereichsradius', 'Raggio area', '구역 반경'],
  ['احفظ المنطقة', 'Save area', 'Bereich speichern', 'Salva area', '구역 저장'],
  ['محتاجين موقعك عشان نحدد المنطقة — اسمح للموقع وجرّب تاني.', 'We need your location to define the area — allow location and try again.', 'Wir brauchen deinen Standort für den Bereich — erlauben und erneut versuchen.', 'Serve la tua posizione per definire l’area — consenti e riprova.', '구역을 정하려면 위치가 필요합니다 — 허용 후 다시 시도하세요.'],
  ['اتحفظت المنطقة', 'Area saved', 'Bereich gespeichert', 'Area salvata', '구역이 저장되었습니다'],
  ['تعذر حفظ المنطقة — مسموح للمسؤول والمساعد فقط', 'Could not save it — only the admin or assistant can', 'Speichern nicht möglich — nur Admin oder Assistent', 'Salvataggio non consentito — solo admin o assistente', '저장할 수 없습니다 — 관리자나 보조 관리자만 가능합니다'],
  ['تحذف المنطقة؟ الاستدعاءات اللي اتبعتت مش هتتأثر.', 'Delete the area? Alerts already sent are not affected.', 'Bereich löschen? Bereits gesendete Alarme bleiben.', 'Eliminare l’area? Gli allarmi già inviati restano.', '구역을 삭제할까요? 이미 보낸 호출은 영향을 받지 않습니다.'],
  ['اتحذفت المنطقة', 'Area deleted', 'Bereich gelöscht', 'Area eliminata', '구역이 삭제되었습니다'],
  ['تعذر حذف المنطقة — مسموح للمسؤول والمساعد فقط', 'Could not delete it — only the admin or assistant can', 'Löschen nicht möglich — nur Admin oder Assistent', 'Eliminazione non consentita — solo admin o assistente', '삭제할 수 없습니다 — 관리자나 보조 관리자만 가능합니다'],
  ['تعذر تحديث أعضاء المنطقة — مسموح للمسؤول والمساعد فقط', 'Could not update the area members — only the admin or assistant can', 'Bereichsmitglieder nicht aktualisiert — nur Admin oder Assistent', 'Aggiornamento membri non consentito — solo admin o assistente', '구역 구성원을 갱신할 수 없습니다 — 관리자나 보조 관리자만 가능합니다'],
  ['مناطق الفريق', 'Team areas', 'Team-Bereiche', 'Aree della squadra', '팀 구역'],
  ['مفيش مناطق بعد.', 'No areas yet.', 'Noch keine Bereiche.', 'Nessuna area.', '아직 구역이 없습니다.'],
  ['حدّد أول منطقة، وبعدها الاستدعاء الخاص هيوصل أعضاؤها الأول.', 'Define the first area — an area call then reaches its members first.', 'Lege den ersten Bereich fest — ein Bereichsruf erreicht dann zuerst seine Mitglieder.', 'Definisci la prima area — l’allarme di zona raggiunge prima i suoi membri.', '첫 구역을 지정하면 지역 호출이 그 구성원에게 먼저 도달합니다.'],
  ['المسؤول لسه ما حددش مناطق — لحد ساعتها الاستدعاء بيوصل الفريق كله.', 'The admin has not defined areas yet — until then an alert reaches the whole team.', 'Der Admin hat noch keine Bereiche festgelegt — bis dahin erreicht ein Alarm das ganze Team.', 'L’admin non ha ancora definito aree — fino ad allora l’allarme raggiunge tutti.', '관리자가 아직 구역을 정하지 않았습니다 — 그전까지는 팀 전체에 알림이 갑니다.'],
  ['منطقتك', 'Your area', 'Dein Bereich', 'La tua area', '내 구역'],
  ['حذف المنطقة', 'Delete area', 'Bereich löschen', 'Elimina area', '구역 삭제'],
  ['مفيش عضو معروف مكانه جوه النطاق', 'No member has a known location inside', 'Kein Mitglied mit bekanntem Standort im Bereich', 'Nessun membro con posizione nota nell’area', '위치가 확인된 구성원이 구역 안에 없습니다'],
  ['{n} عضو في المنطقة', '{n} members in the area', '{n} Mitglieder im Bereich', '{n} membri nell’area', '구역 내 구성원 {n}명'],
  ['استدعاء المنطقة', 'Call this area', 'Bereich alarmieren', 'Allerta l’area', '이 구역 호출'],
  ['حدّد الأعضاء', 'Pick members', 'Mitglieder wählen', 'Scegli membri', '구성원 선택'],
  ['اللي بتعلّم عليه بيتحسب من أعضاء المنطقة حتى لو موقعه مش متسجل.', 'Whoever you tick counts as a member of the area even without a saved location.', 'Angehakte Personen zählen zum Bereich, auch ohne gespeicherten Standort.', 'Chi selezioni conta come membro dell’area anche senza posizione salvata.', '체크한 사람은 위치가 없어도 구역 구성원으로 계산됩니다.'],
  ['استدعاء المنطقة دي؟', 'Call this area?', 'Diesen Bereich alarmieren?', 'Allertare quest’area?', '이 구역을 호출할까요?'],
  ['الموجة الأولى لأعضاء المنطقة، وبعدها باقي الفريق.', 'First wave to the area, then the rest of the team.', 'Erste Welle an den Bereich, dann der Rest des Teams.', 'Prima ondata all’area, poi il resto della squadra.', '1차는 구역, 그다음 나머지 팀.'],
  ['تفاصيل (اختياري)', 'Details (optional)', 'Details (optional)', 'Dettagli (facoltativo)', '상세 정보(선택)'],
  ['باقي الفريق يتنبّه بعد', 'The rest of the team is notified after', 'Rest des Teams wird alarmiert nach', 'Il resto della squadra viene avvisato dopo', '나머지 팀 알림 시점'],
  ['دقيقة', 'min', 'Min.', 'min', '분'],
  ['أرسل الاستدعاء الخاص', 'Send the area call', 'Bereichsruf senden', 'Invia l’allarme di zona', '지역 호출 보내기'],
  ['مفيش أعضاء معروف مكانهم جوه النطاق — التنبيه اتبعت للفريق كله', 'No members with a known location inside — the alert went to the whole team', 'Keine Mitglieder mit bekanntem Standort im Bereich — Alarm an das ganze Team', 'Nessun membro con posizione nota nell’area — avviso a tutta la squadra', '구역 안에 위치가 확인된 구성원이 없습니다 — 팀 전체에 알림을 보냈습니다'],
  ['الاستدعاء وصل {n} عضو في {a} الأول — باقي الفريق بعد {t}', 'The call reached {n} members in {a} first — the rest of the team in {t}', 'Der Ruf erreichte zuerst {n} Mitglieder in {a} — der Rest in {t}', 'L’allarme ha raggiunto prima {n} membri in {a} — il resto tra {t}', '{a}의 구성원 {n}명에게 먼저 전달되었습니다 — 나머지는 {t} 후'],
  ['الاستدعاء وصل {n} عضو في {a}. الموجة التانية محتاجة المسؤول يشغّلها.', 'The call reached {n} members in {a}. The second wave needs the admin to start it.', 'Der Ruf erreichte {n} Mitglieder in {a}. Die zweite Welle muss der Admin starten.', 'L’allarme ha raggiunto {n} membri in {a}. La seconda ondata deve avviarla l’admin.', '{a}의 구성원 {n}명에게 전달되었습니다. 2차 호출은 관리자가 시작해야 합니다.'],
  ['تعذر إرسال الاستدعاء الخاص', 'Could not send the area call', 'Bereichsruf nicht gesendet', 'Invio allarme non riuscito', '지역 호출을 보내지 못했습니다'],
  ['مفيش نت — الاستدعاء مش اتبعت دلوقتي، جرّب أول ما الشبكة ترجع.', 'No connection — the call was not sent now, try again when the network is back.', 'Keine Verbindung — der Ruf wurde nicht gesendet, sobald das Netz zurück ist erneut versuchen.', 'Nessuna connessione — l’allarme non è stato inviato, riprova quando torna la rete.', '연결 없음 — 지금은 전송되지 않았습니다. 네트워크가 돌아오면 다시 시도하세요.'],
  ['إزاي الموجات بتشتغل', 'How the waves work', 'Wie die Wellen funktionieren', 'Come funzionano le ondate', '호출 단계 작동 방식'],
  ['الموجة الأولى: إشعار لأعضاء المنطقة بس، والصفارة بتضرب عندهم. الموجة التانية مجدولة على السيرفر بعد الوقت اللي تختاره، فبتنطلق والتطبيق مقفول. لو الجدولة مش متاحة، المسؤول بيشغّلها من كارت الاستدعاء بزرار.', 'Wave one: a notification to the area members only, and the siren sounds for them. Wave two is scheduled on the server after the delay you pick, so it fires even with the app closed. If scheduling is not available, the admin starts it from the alert card with one tap.', 'Welle eins: Benachrichtigung nur an die Mitglieder im Bereich, dort heult die Sirene. Welle zwei wird serverseitig nach der gewählten Verzögerung geplant und läuft auch bei geschlossener App. Ist das nicht möglich, startet der Admin sie per Tipp auf der Alarmkarte.', 'Ondata uno: notifica ai soli membri dell’area, con la sirena per loro. L’ondata due è pianificata sul server dopo il ritardo scelto, quindi parte anche ad app chiusa. Se la pianificazione non è disponibile, l’admin la avvia dalla scheda dell’allarme.', '1차: 구역 구성원에게만 알림이 가고 사이렌이 울립니다. 2차는 선택한 지연 후 서버에서 예약되어 앱이 닫혀 있어도 실행됩니다. 예약이 불가하면 관리자가 알림 카드에서 직접 시작합니다.'],
  ['عضو المنطقة بيتحدد بطريقة واحدة من اتنين: موقعه الحالي جوه نطاقها، أو تعيين يدوي من المسؤول.', 'An area member is one of two things: their current location is inside the radius, or the admin assigned them by hand.', 'Bereichsmitglied ist man auf zwei Wegen: aktueller Standort im Radius oder manuelle Zuweisung durch den Admin.', 'Si è membri dell’area in due modi: posizione attuale nel raggio, oppure assegnazione manuale dell’admin.', '구역 구성원은 두 가지 중 하나입니다: 현재 위치가 반경 안, 또는 관리자의 수동 지정.'],
  ['منطقة', 'Area', 'Bereich', 'Area', '구역'],
  ['الموجة الأولى', 'First wave', 'Erste Welle', 'Prima ondata', '1차'],
  ['الموجة التانية', 'Second wave', 'Zweite Welle', 'Seconda ondata', '2차'],
  ['{n} عضو في المنطقة اتنبّهوا الأول', '{n} members in the area were alerted first', '{n} Mitglieder im Bereich zuerst alarmiert', '{n} membri nell’area avvisati per primi', '구역 구성원 {n}명에게 먼저 알림'],
  ['باقي الفريق اتنبّه', 'the rest of the team was notified', 'der Rest des Teams wurde alarmiert', 'il resto della squadra è stato avvisato', '나머지 팀에도 알림'],
  ['باقي الفريق بعد {t}', 'the rest of the team in {t}', 'der Rest des Teams in {t}', 'il resto tra {t}', '나머지 팀 {t} 후'],
  ['وقت الموجة التانية جه', 'the second wave is due now', 'die zweite Welle ist jetzt fällig', 'la seconda ondata è scaduta', '2차 시점이 지났습니다'],
  ['حرّك باقي الفريق', 'Move the rest of the team', 'Rest des Teams alarmieren', 'Attiva il resto della squadra', '나머지 팀 호출'],
  ['الموجة التانية انطلقت — باقي الفريق اتنبّه', 'Second wave sent — the rest of the team was notified', 'Zweite Welle gesendet — Rest des Teams alarmiert', 'Seconda ondata inviata — resto della squadra avvisato', '2차 호출 발송 — 나머지 팀에 알림이 갔습니다'],
  ['تعذر تنبيه باقي الفريق', 'Could not notify the rest of the team', 'Rest des Teams nicht alarmiert', 'Impossibile avvisare il resto della squadra', '나머지 팀에 알릴 수 없었습니다'],
  ['أنت في منطقة {a}', 'you are in {a}', 'du bist in {a}', 'sei in {a}', '{a}에 있습니다'],
  ['كارثة في منطقة {a} — اتحرك.', 'A disaster in {a} — move.', 'Katastrophe in {a} — los.', 'Calamità in {a} — muoviti.', '{a}에 재난 — 출동하세요.'],
  ['البلاغ وصل {n} عضو في {a} الأول — باقي الفريق بعد {t}', 'The report reached {n} members in {a} first — the rest in {t}', 'Die Meldung erreichte zuerst {n} Mitglieder in {a} — der Rest in {t}', 'La segnalazione ha raggiunto prima {n} membri in {a} — il resto tra {t}', '{a}의 구성원 {n}명에게 먼저 전달 — 나머지는 {t} 후'],
  ['البلاغ وصل {n} عضو في {a} الأول — الموجة التانية محتاجة المسؤول', 'The report reached {n} members in {a} first — the second wave needs the admin', 'Die Meldung erreichte zuerst {n} Mitglieder in {a} — Welle zwei braucht den Admin', 'La segnalazione ha raggiunto prima {n} membri in {a} — la seconda ondata richiede l’admin', '{a}의 구성원 {n}명에게 먼저 전달 — 2차는 관리자가 필요합니다'],
]
for (const row of AREA_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── الدردشة جوه صفحة التواصل ──────────────────────────────
const CONTACT_CHAT_ROWS = [
  ['نفس محادثة الفريق بالظبط — متاحة من هنا على طول.', 'The same team chat — right here, without leaving.', 'Derselbe Team-Chat — direkt hier, ohne zu wechseln.', 'La stessa chat della squadra — qui, senza cambiare pagina.', '같은 팀 채팅 — 여기서 바로.'],
]
for (const row of CONTACT_CHAT_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── خدمات الطوارئ القريبة (Google Maps Grounding) ─────────
const NEARBY_MAPS_ROWS = [
  ['خدمات', 'Services', 'Dienste', 'Servizi', '서비스'],
  ['خدمات قريبة', 'Nearby services', 'Dienste in der Nähe', 'Servizi vicini', '주변 서비스'],
  ['خدمات الطوارئ القريبة', 'Nearby emergency services', 'Nahegelegene Notfalldienste', 'Servizi di emergenza vicini', '주변 응급 서비스'],
  ['بحث مباشر عبر خرائط جوجل لأقرب المرافق والجهات المساندة', 'Live Google Maps lookup for the closest emergency facilities', 'Live-Suche über Google Maps nach nahen Notfalldiensten', 'Ricerca live su Google Maps per i presidi più vicini', 'Google 지도 기반 가까운 응급 시설 검색'],
  ['نقطة البحث', 'Search point', 'Suchpunkt', 'Punto di ricerca', '검색 기준 위치'],
  ['موقع الاستدعاء', 'Alert spot', 'Notruf-Standort', 'Luogo dell’allarme', '알림 위치'],
  ['موقع الكارثة', 'Disaster spot', 'Katastrophenort', 'Luogo calamità', '재난 위치'],
  ['اختر نوع الخدمة', 'Choose service type', 'Diensttyp wählen', 'Scegli il servizio', '서비스 유형 선택'],
  ['مستشفيات وطوارئ', 'Hospitals & ER', 'Krankenhäuser & Notaufnahme', 'Ospedali e PS', '병원 · 응급실'],
  ['صيدليات', 'Pharmacies', 'Apotheken', 'Farmacie', '약국'],
  ['دفاع مدني وشرطة', 'Civil defense & police', 'Feuerwehr & Polizei', 'Vigili del fuoco e polizia', '소방 · 경찰'],
  ['ملاجئ ونقاط آمنة', 'Shelters & safe points', 'Unterkünfte & Sammelpunkte', 'Rifugi e punti sicuri', '대피소 · 안전지점'],
  ['أو ابحث: مركز حروق، بنك دم، إسعاف…', 'Or search: burn unit, blood bank, clinic…', 'Oder suchen: Verbrennungszentrum, Blutbank…', 'Oppure cerca: centro ustioni, banca del sangue…', '또는 검색: 화상센터, 혈액원, 구급…'],
  ['بحث', 'Search', 'Suchen', 'Cerca', '검색'],
  ['اكتب اسم الخدمة أو المكان المطلوب البحث عنه', 'Enter a service or place to search for', 'Gib einen Dienst oder Ort ein', 'Inserisci un servizio o luogo da cercare', '검색할 서비스나 장소를 입력하세요'],
  ['جاري البحث في خرائط جوجل حول الموقع…', 'Searching Google Maps around the location…', 'Suche auf Google Maps in der Umgebung…', 'Ricerca su Google Maps nei dintorni…', 'Google 지도에서 주변을 검색하는 중…'],
  ['تعذر البحث عن الخدمات القريبة', 'Could not search nearby services', 'Suche fehlgeschlagen', 'Ricerca non riuscita', '주변 서비스를 검색하지 못했습니다'],
  ['جرّب تاني', 'Try again', 'Erneut versuchen', 'Riprova', '다시 시도'],
  ['مواقع موثّقة على خرائط جوجل ({n})', 'Verified Google Maps places ({n})', 'Verifizierte Google-Maps-Orte ({n})', 'Luoghi verificati su Google Maps ({n})', 'Google 지도 확인 장소 ({n})'],
  ['خرائط جوجل', 'Google Maps', 'Google Maps', 'Google Maps', 'Google 지도'],
  ['عرض التفاصيل', 'View details', 'Details ansehen', 'Vedi dettagli', '자세히 보기'],
  ['أقرب مستشفى', 'Nearest hospital', 'Nächstes Krankenhaus', 'Ospedale più vicino', '가장 가까운 병원'],
]
for (const row of NEARBY_MAPS_ROWS) {
  ROWS.push(row)
  for (let j = 1; j < ORDER.length; j += 1) INDEX[ORDER[j]].set(row[0], row[j])
}

// ── لغات إضافية ──────────────────────────────────────────
// كل لغة في ملف لوحدها في src/langs — مفاتيحها نفس النصوص العربية فوق.
for (const pack of EXTRA_PACKS) {
  if (!pack || !pack.code || !pack.dict) continue
  LANGS.push({ code: pack.code, label: pack.label, short: pack.short, dir: pack.dir || 'ltr' })
  LOCALITY[pack.code] = pack.locale || pack.code
  const map = new Map()
  for (const [ar, value] of Object.entries(pack.dict)) {
    if (ar && value) map.set(ar, value)
  }
  INDEX[pack.code] = map
}
