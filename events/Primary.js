function processSubmit(e) 
{
  colNames("full");
  var formData = e.values;
  formData.unshift("");
  
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);  
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);  
  var activeRow = determineIsEdit(ss);

  if(activeRow>0) {
    formData = removeLibraryTag(formData,activeRow,ss);
    processEditRow(formData,ss,responseSheet,activeRow);
   }
  else {
    activeRow = responseSheet.getLastRow();
    formData = removeLibraryTag(formData,activeRow,ss);
    processNewRow(formData,ss,responseSheet,activeRow);  
  }
  responseSheet.sort(1);
}

function processEditRow(formData,ss,responseSheet,editRow) 
{ 
  //pop last col of unshifted array so edit doesn't overwrite a col
  var weeklyRepeat = formData.pop();
  var dailyRepeat = formData[COL_LASTEVENTDAYS];

  //if editing name or location, need to re-build "name (location)" string
  var eLocation = formData[COL_EVENTLOCATION]
  var eName = formData[COL_EVENTNAME]
  if(eLocation == "") {
    eLocation = getCellValue(editRow,COL_EVENTLOCATION,ss);
  }
  if(eName == "") {
    eName = getCellValue(editRow,COL_EVENTNAME,ss);
  }  
  var locationStr = eName + " (" + eLocation + ")";
  setCellValue(editRow,COL_EVENTNAME,locationStr,ss);  

  var allDates = processRepeating(editRow,ss);  

  //delete expired last week/day on a change
  if(dailyRepeat.length > 1) {
    setCellValue(editRow,COL_LASTEVENTWEEKS,"",ss);  
  }
  if(weeklyRepeat.length > 1) {
    setCellValue(editRow,COL_LASTEVENTDAYS,"",ss);    
  }
  if(dailyRepeat.length == 0 && weeklyRepeat.length == 0) {
    setCellValue(editRow,COL_LASTEVENTWEEKS,"",ss);  
    setCellValue(editRow,COL_LASTEVENTDAYS,"",ss);        
  }
  
  //update sumbitter on changes
  var emailValues = responseSheet.getRange(editRow, 1, 1, responseSheet.getLastColumn()).getValues()[0];
  emailValues.unshift("");
  sendContactResponseEmail(emailValues, allDates);
}

function processNewRow(formData,ss,responseSheet,activeRow)
{
  var eventId = getNextEventId(ss);
  var editUrl = getEditUrl();
  var formResponseId = getFormResponseId();
  var calendarUrl = buildCalendarUrl(formData[COL_EVENTDATE]);
  var categoryId = lookupCategoryId(formData[COL_CATEGORY],ss);
  var peopleToMail = [];
  
  setCellValue(activeRow,COL_STATUS,STATUS_PENDING,ss);
  setCellValue(activeRow,COL_EVENTID,eventId,ss);  
  setCellValue(activeRow,COL_CATID,categoryId,ss);
  setCellValue(activeRow,COL_CALENDARURL,calendarUrl,ss);  
  setCellValue(activeRow,COL_EDITURL,editUrl,ss);  
  setCellValue(activeRow,COL_FORMRESPONSEID,formResponseId,ss);  

  var location = formData[COL_EVENTLOCATION];  
  var locationStr = formData[COL_EVENTNAME] + " (" + location + ")";
  setCellValue(activeRow,COL_EVENTNAME,locationStr,ss);  
  
  var allDates = processRepeating(activeRow,ss);

  var admins = lookupAdminEmails(formData[COL_ADMINNAME],ss);
  var secretaries = findEmailsByRole(ROLE_SECRETARY,ss)
  
  peopleToMail = admins.concat(secretaries);
  
  if(location.indexOf("Gym") != -1)  {
    var athleticsContacts = findEmailsByRole(ROLE_ATHLETICS,ss);
    for(var c=0;c<athleticsContacts.length;c++)  {
        peopleToMail.push(athleticsContacts[c]);
    }
  }

  sendEventEmails(editUrl,peopleToMail,eventId,calendarUrl,allDates,formData);  
  sendContactResponseEmail(formData, allDates);
}

function processRepeating(activeRow,ss)  {
  var daily = false;
  var weekly = false;
  let monthly = false;
  var endDate;
  var formattedDates = "";
  if(getCellValue(activeRow,COL_ISREPEATING,ss) == "Repeats Daily")
  {
    endDate = new Date(getCellValue(activeRow,COL_LASTEVENTDAYS,ss));
    daily = true;
  }
  else if(getCellValue(activeRow,COL_ISREPEATING,ss) == "Repeats Weekly")
  {
    endDate = new Date(getCellValue(activeRow,COL_LASTEVENTWEEKS,ss));
    weekly = true;
  }
  else if(getCellValue(activeRow,COL_ISREPEATING,ss) == "Repeats Monthly")
  {
    endDate = new Date(getCellValue(activeRow,COL_LASTEVENTMONTHS,ss));
    weekly = true;
  }
  else
  {
    //for a non-repeating event
    formattedDates = getCellValue(activeRow,COL_EVENTDATE,ss).toLocaleDateString();
  }
  
  if(daily || weekly || monthly) {
    let datesArray = createDatesArray(new Date(getCellValue(activeRow,COL_EVENTDATE,ss)),endDate,daily,weekly,monthly)[0];

    for(let x=0;x<datesArray.length;x++)
    {
      var nextDate = new Date(datesArray[x]).toLocaleDateString();        
      var separator = "";
      if(x != datesArray.length-1) {
        separator = " *** "
      }
      
      formattedDates += "[" + nextDate + "]" + separator;
    }    
  }
  setCellValue(activeRow,COL_ALLDATES,formattedDates,ss);
  
  return formattedDates;
}

function setCellValue(row,col,value,ss)
{
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);
  responseSheet.getRange(row,col).setValue(value);
}

function getCellValue(row,col,ss)
{
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);
  return responseSheet.getRange(row,col).getValue();
}

function getNextEventId(ss) {
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);  
  var eventSheet = ss.getSheetByName(EVENTS_SHEET);
  var r1 = responseSheet.getRange(2,COL_EVENTID,responseSheet.getLastRow(),1).getValues();  
  var r2 = eventSheet.getRange(2,COL_EVENT_EVENTID,eventSheet.getLastRow(),1).getValues();
  var maxValue1= Math.max.apply(Math,r1);
  var maxValue2= Math.max.apply(Math,r2);  
  if(maxValue1 >= maxValue2) { 
    return maxValue1 + 1; 
  } else { 
    return maxValue2 + 1; 
  }
}

function determineIsEdit(ss) {
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);   
  var form = FormApp.openById(FORM_ID);
  var formResponses = form.getResponses();  
  var editUrls = responseSheet.getRange(2, COL_EDITURL, responseSheet.getLastRow(),1).getValues();
  var latestResponse = formResponses[formResponses.length-1].getEditResponseUrl();  
  var editRow = -1;
  
  for(var f=0;f<editUrls.length;f++) {
    if(editUrls[f][0] == latestResponse) {
      editRow = f+2;    //+2 for 1 based row and headers
    }
  }
  return editRow;
}

function removeLibraryTag(formData,activeRow,ss) {
    //undo library from tag line
    var libraryStr = "Library"
    if(formData[COL_EVENTLOCATION].indexOf(libraryStr)!=-1){
      formData[COL_EVENTLOCATION] = libraryStr;
      setCellValue(activeRow,COL_EVENTLOCATION,libraryStr,ss);
    }    
    return formData;
}

function allToPlainText(ss) {
  sheet.getRange(1,n).setNumberFormat('@STRING@');
}
