/**
 * 피트니스허브 (FITNESS HUB) — 1단계 실시간 견적·입점·간편문의 알림 수신기 (무료 Google Apps Script)
 *
 * 구글 시트에 [비교견적접수], [파트너입점], [간편문의] 3개 탭으로 자동 정리되고,
 * 새 접수가 들어올 때마다 본인 Gmail로 즉시 알림 메일이 발송됩니다.
 */

const ADMIN_EMAIL = ""; // 비워두면 스크립트 소유자(본인 구글 계정) 이메일로 자동 발송됩니다.

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: "fitnesshub-lead-receiver" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const leadType = data.leadType || "비교견적 신청";
    const sheetName =
      leadType === "파트너 입점 신청"
        ? "파트너입점"
        : leadType === "1:1 간편 문의"
          ? "간편문의"
          : "비교견적접수";

    let sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      if (sheetName === "파트너입점") {
        sheet.appendRow(["접수시각", "업체명", "등급", "지역", "취급분야", "전시장", "로고표기", "소개", "접수URL"]);
      } else if (sheetName === "간편문의") {
        sheet.appendRow(["접수시각", "성함/업체명", "회신연락처", "문의분류", "문의내용", "접수URL"]);
      } else {
        sheet.appendRow(["접수시각", "고객명", "연락처", "지역", "공간유형", "평수", "예산", "필요분야", "지정업체", "현장조건", "도면·상세요청", "접수URL"]);
      }
      sheet.setFrozenRows(1);
    }

    if (sheetName === "파트너입점") {
      sheet.appendRow([
        data.submittedAt || new Date().toLocaleString("ko-KR"),
        data.company || "",
        data.tier || "",
        data.region || "",
        data.categories || "",
        data.showroom || "",
        data.logoMode || "",
        data.description || "",
        data.pageUrl || ""
      ]);
    } else if (sheetName === "간편문의") {
      sheet.appendRow([
        data.submittedAt || new Date().toLocaleString("ko-KR"),
        data.customerName || "",
        data.contact || "",
        data.inquiryType || "",
        data.message || "",
        data.pageUrl || ""
      ]);
    } else {
      sheet.appendRow([
        data.submittedAt || new Date().toLocaleString("ko-KR"),
        data.customerName || "",
        data.customerPhone || "",
        data.region || "",
        data.spaceType || "",
        data.area || "",
        data.budget || "",
        data.categories || "",
        data.targetPartner || "",
        data.siteCondition || "",
        data.detailNote || "",
        data.pageUrl || ""
      ]);
    }

    // 실시간 이메일 알림 발송
    const recipient = ADMIN_EMAIL || Session.getActiveUser().getEmail();
    if (recipient) {
      const subject = `[피트니스허브] 새 ${leadType} 도착${data.customerName ? ` (${data.customerName})` : data.company ? ` (${data.company})` : ""}`;
      const lines = Object.entries(data).map(([k, v]) => `- ${k}: ${v}`);
      MailApp.sendEmail({
        to: recipient,
        subject: subject,
        body: `피트니스허브에 새로운 접수가 들어왔습니다.\n\n${lines.join("\n")}\n\n스프레드시트 바로 보기:\n${ss.getUrl()}`
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, sheet: sheetName }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
