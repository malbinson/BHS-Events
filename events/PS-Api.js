count=0;
function apiCall() {
  count++;  
  colNames("full");
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);  
  var varsSheet = ss.getSheetByName(VARS_SHEET); 
  var announcementSheet = ss.getSheetByName(ANNOUNCEMENT_SHEET);
  var varsRange = varsSheet.getRange(2,1,varsSheet.getLastRow(),varsSheet.getLastColumn()).getValues();
  var oAuthKey;
  var oAuthKeyRange;
  
  for(var d=0;d<varsRange.length;d++) {
    if(varsRange[d][0]=="ps_oauth_key") {
      oAuthKey = varsRange[d][1];
      oAuthKeyRange = varsSheet.getRange(d+2,2);
    }
  }
    
  var url = "https://ps.berkeley.net/ws/schema/query/net.berkelyschools.bulletinItems/"

  var options =
   {
     "method" : "POST",
     "muteHttpExceptions" : true,
     "headers" : {
       "authorization" : oAuthKey,
       "content-type" : "application/json",
       "accept" : "application/json"      
     }
   };

  var response = UrlFetchApp.fetch(url,options);
  var responseCode = response.getResponseCode();

  if(responseCode == 200 && response.getContentText().length>25) {
    var json = response.getContentText();
    var data = JSON.parse(json);
    
    for(var x=0;x<data.record.length;x++) {
      var event = data.record[x].tables.bulletinitems; 
      if(!isAnnouncementIdPresent(event.id,announcementSheet)) {
        var writeRange = announcementSheet.getRange(announcementSheet.getLastRow()+1,1,1,5);
        writeRange.setValues([[event.id,event.name,event.startdate,event.enddate,event.body]]);
      }
    }
  }

  if(responseCode == 401 || responseCode == 400) {
    MailApp.sendEmail("mattalbinson@berkeley.net", 
                      "PS API Call Failed", 
                      "ResponseCode: " + responseCode + "\nResponse: " + response.getHeaders().toSource() + "\n has failed times: " + count);

    getRefreshCode(oAuthKeyRange,varsRange,varsSheet);
  }
}

function getRefreshCode(oAuthKeyRange,varsRange,varsSheet) {
  var idCell;
  var secretCell;
  
  for(var d=0;d<varsRange.length;d++) {
    if(varsRange[d][0]=="client_id") {
      idCell = varsRange[d][1];
    }
    if(varsRange[d][0]=="client_secret") {
      secretCell = varsRange[d][1];
    }
  }
  
  //var credentials = Utilities.base64Encode(id + ":" + secret);
  
  var options = {
     "method" : "POST",
     "content-Type": "application/x-www-form-urlencoded",
     "payload": {"grant_type": "client_credentials"}
  };

   var response = UrlFetchApp.fetch("https://ps.berkeley.net/oauth/access_token?client_id=" + idCell + "&client_secret=" + secretCell, options);
   var json = response.getContentText();
   var data = JSON.parse(json);
   
   oAuthKeyRange.setValue(data.token_type + " " + data.access_token); 
   
   if(count<5) {
     apiCall();
   }
}

function isAnnouncementIdPresent(eventId,announcementSheet) {
  var ids = announcementSheet.getRange(2,1,announcementSheet.getLastRow(),1).getValues();  
  for(var t=0;t<ids.length;t++) {
    if(eventId == ids[t][0].toString()) {
      return true;
    }
  }
  return false;
}



