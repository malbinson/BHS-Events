//Remove past events from RESPONSES sheet based on date 
//Trigger activated to run every 12 hours.
function archivePastEvents() {
  colNames("full");
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);
  var archiveSheet = ss.getSheetByName(ARCHIVE_SHEET);
  var numRows = responseSheet.getLastRow();
  var numCols = responseSheet.getLastColumn();
  var deleteRows = [];

  var now = new Date();
  now = now.setDate(now.getDate()-1);

  if(numRows > 1) {
    var allData = responseSheet.getRange(2, 1, numRows - 1, numCols).getValues();

    for(var i=0;i<allData.length;i++) {
      var row = allData[i];
      row.unshift("");

      var eventDate = row[COL_EVENTDATE];

      var lastEvent="";
      if(typeof row[COL_LASTEVENTWEEKS] == "object") {
        lastEvent = row[COL_LASTEVENTWEEKS];
      }
      if(typeof row[COL_LASTEVENTDAYS] == "object") {
        lastEvent = row[COL_LASTEVENTDAYS];
      }

      if(eventDate < now && (lastEvent === "" || lastEvent < now)) {
        deleteRows.push(i+2);  // +2 for 0-based index and header row
      }
    }
  }

  for(var t=0;t<deleteRows.length;t++) {
    var archiveRange = responseSheet.getRange(deleteRows[t],1,1,numCols);
    archiveRange.copyTo(archiveSheet.getRange(archiveSheet.getLastRow()+1,1,1,archiveSheet.getLastColumn()));
    archiveRange.clear();
    archiveRange.clearNote();
  }
  responseSheet.sort(1);
  archiveSheet.sort(6);
}

//remind admins when they have an event that is pending 
//not triggered to run at the moment
function remindAdmins() {
  colNames("full");
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);  
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);
  var numRows = responseSheet.getLastRow()+1;

  for(var i=2;i<numRows;i++) {     
    var currentRange = responseSheet.getRange(i,1,1,responseSheet.getLastColumn());
    var dataRow = currentRange.getValues()
    dataRow[0].unshift("");
    var now = new Date();

    if(dataRow[0][COL_STATUS] == STATUS_PENDING && (now - dataRow[0][COL_TIMESTAMP]) > DAYS_UNTIL_REMIND)
    {
      sendAdminReminderEmail(dataRow[0],ss,DAYS_TO_REMIND);     
    }
  }
}

//Remove past events from EVENTS sheet based on date 
// NO LONGER USED
// NO LONGER USED
function deletePastEvents() { 
  // Load the library (key: MHMchiX6c1bwSqGM1PZiW_PxhMjh3Sh48).
  var moment = Moment.load();
  colNames("full");
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);  
  var eventsSheet = ss.getSheetByName(EVENTS_SHEET);  
  var numRows = eventsSheet.getLastRow();
  var deleteRows = [];
  var yesterday = new Date();
  yesterday = yesterday.setDate(yesterday.getDate()-1);

  for(var i=2;i<numRows;i++) {     
    var currentRange = eventsSheet.getRange(i,1,1,eventsSheet.getLastColumn());
    var v = currentRange.getValues();
    v[0].unshift("");
    var eventDate = v[0][COL_EVENTDATE];
    
    //user entered event (date) vs event from remote calendar (string)
    if(typeof eventDate === "string" && eventDate.indexOf("T") != -1) {    
      eventDate = new Date(moment(v[0][COL_EVENTDATE]))
    }
    
    if(eventDate < yesterday) {       
      deleteRows.push(i);      
    }        
  }  

  for(var t=0;t<deleteRows.length;t++) {  
    var deleteRange = eventsSheet.getRange(deleteRows[t],1,1,eventsSheet.getLastColumn());
    deleteRange.clear();
    deleteRange.clearNote();
  }  
  eventsSheet.sort(6);
}







