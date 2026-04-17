// ==============================================================
// Google Apps Script 後端邏輯
// 請將此段程式碼複製並貼上到您的 Google Apps Script 專案中
// ==============================================================

var sheetName = 'Feedback'; // 您的工作表名稱，預設為 Feedback
var adminUser = 'admin';    // 預設登入帳號，請務必自行修改！
var adminPass = '123456';   // 預設登入密碼，請務必自行修改！

function doGet(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  
  // 如果找不到工作表，自動建立一個，並加上標題列
  if (!sheet) {
    sheet = SpreadsheetApp.getActiveSpreadsheet().insertSheet(sheetName);
    sheet.appendRow(['Timestamp', 'Name', 'Email', 'Rating', 'Message']);
  }

  var action = e.parameter.action;

  // 設定回傳格式為 JSON
  var output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);

  // 動作 1：提交問卷
  if (action === 'submit') {
    var timestamp = new Date();
    var name = e.parameter.name || '';
    var email = e.parameter.email || '';
    var message = e.parameter.message || '';
    var rating = e.parameter.rating || '';
    
    // 新增一筆資料到試算表
    sheet.appendRow([timestamp, name, email, rating, message]);
    
    output.setContent(JSON.stringify({"result": "success"}));
    return output;
  }
  
  // 動作 2：管理者登入驗證
  if (action === 'login') {
    var user = e.parameter.username;
    var pass = e.parameter.password;
    
    if (user === adminUser && pass === adminPass) {
       output.setContent(JSON.stringify({"result": "success"}));
    } else {
       output.setContent(JSON.stringify({"result": "error", "message": "Invalid credentials"}));
    }
    return output;
  }
  
  // 動作 3：取得回饋資料 (提供給後台)
  if (action === 'getData') {
    var user = e.parameter.username;
    var pass = e.parameter.password;
    
    if (user === adminUser && pass === adminPass) {
      // getDisplayValues 會將日期時間轉換成試算表上顯示的格式字串，比較好處理
      var data = sheet.getDataRange().getDisplayValues(); 
      var result = [];
      
      if (data.length > 1) {
        var headers = data[0];
        // 從最新的一筆開始讀取 (反向迴圈)，跳過標題列
        for(var i = data.length - 1; i > 0; i--) { 
          var row = {};
          for(var j = 0; j < headers.length; j++) {
            row[headers[j]] = data[i][j];
          }
          result.push(row);
        }
      }
      output.setContent(JSON.stringify({"result": "success", "data": result}));
    } else {
      output.setContent(JSON.stringify({"result": "error", "message": "Unauthorized"}));
    }
    return output;
  }

  // 預設錯誤回覆
  output.setContent(JSON.stringify({"result": "error", "message": "Invalid action"}));
  return output;
}
