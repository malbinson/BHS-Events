function startRead() {
 // Load the library (key: MHMchiX6c1bwSqGM1PZiW_PxhMjh3Sh48).
 var moment = Moment.load();

 colNames("full");  
 var ss = SpreadsheetApp.getActiveSpreadsheet();
 var eventSheet = ss.getSheetByName("Events");
 var lastRow = eventSheet.getLastRow();

 var allRows = eventSheet.getRange(2, 1, lastRow, 13);
 allRows.clear();
 
 var rangeStart = new Date();
 var rangeEnd = (new Date(rangeStart.getTime() + (DAYS_TO_GET * 86400000)));
 idCount = 0;
 
 var optionalArgs = {
    timeMin: rangeStart.toISOString(),
    timeMax: rangeEnd.toISOString(),
    maxResults: 200,
    showDeleted: false,
    singleEvents: true 
  };

  for(var p=0;p<SOURCE_CALENDARS.length;p++)  {
     var calendar = SOURCE_CALENDARS[p]; 
     var events = Calendar.Events.list(calendar.calendarId,optionalArgs).items;      
     if(calendar.sync) {
       addNewRows(ss,calendar,moment,events);
     }  
   }
  //redo sort!
  eventSheet.sort(6);
}

function addNewRows(ss,calendar,moment,events) {
   var eventId = 1;
   var eventSheet = ss.getSheetByName(EVENTS_SHEET);
   var lastRow = eventSheet.getLastRow();
  
   for(var i=0;i<events.length;i++)  {
     var e = events[i];
     idCount++;
     
     var dTime;
     if(e.start.date !== undefined) {
       dTime = e.start.date;
     }     
     if(e.start.dateTime !== undefined) {
       dTime = e.start.dateTime;
     }
     
     var setItems = 
      [
      new Date(e.updated),
      e.summary,
      e.location,
      e.description,
      scrapeCategoryName(calendar.categoryName,e),
      moment(dTime).format("MM/DD/YYYY"),
      moment(dTime).format("h:mm A"),
      moment(e.end.dateTime).format("h:mm A"),
      e.creator.email,
      scrapeCategoryId(calendar.categoryId,e,ss),
      eventId+idCount,
      e.id,
      calendar.calendarId
      ];   

     for(var k=0;k<setItems.length;k++) { 
       if(setItems[k] !== undefined) {
         if(typeof setItems[k] === 'string') {
           setItems[k] = setItems[k].trim();
         }
         eventSheet.getRange(lastRow+i+1,k+1,1,1).setValue(setItems[k]);
       }
     }
   }
}

function scrapeCategoryName(categoryName,e) {
  if(categoryName == "Other" && e.description != undefined) {
    if(e.description.indexOf("Category:") != -1) {
      categoryName = e.description.substring(e.description.indexOf("Category:")+10,e.description.length).trim();
    }
  }
  return categoryName;
}

function scrapeCategoryId(categoryId,e,ss) {  
  if(categoryId==99 && e.description != undefined) {
    if(e.description.indexOf("Category:") != -1) {
      categoryId = lookupCategoryId(e.description.substring(e.description.indexOf("Category:")+10,e.description.length).trim(),ss);
    }
  }  
  return categoryId;
}
