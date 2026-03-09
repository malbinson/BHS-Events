function findRowNumberFromId(eventId,ss)
{
  colNames("app");
  var eventSheet = ss.getSheetByName(RESPONSE_SHEET);
  var idRange = eventSheet.getRange(2,COL_EVENTID,eventSheet.getLastRow()).getValues();
  
  for(var i=0;i<idRange.length;i++)
  {
    if(idRange[i] == eventId)
    {
      return i+2;
    }
  }
}

function getEventObjectFromId(eventId,ss)
{
  colNames("full");
  var event = {};
  var columnNames = [];
  var displayData = [];
  var rowData = findRowDataFromId(eventId,ss);
  
  if(rowData != -1) {  
    for(var d=0; d<fieldArrayItem.length;d++) {
      columnNames[d]  = COL_NAMES[fieldArrayItem[d]];    
      if(typeof rowData[fieldArrayItem[d]] == "object") {
        displayData[d] = rowData[fieldArrayItem[d]].toLocaleDateString();
      } else {
        displayData[d] = rowData[fieldArrayItem[d]].toString();
      }
    }  
  
    event["columnNames"] = columnNames;
    event["rowData"] = displayData;
    event["editUrl"] = rowData[COL_EDITURL];
    event["listUrl"] = APP_URL_LIST_FILTER_PENDING;
    event["empty"] = false;
  }
  else {
    event["empty"]=true;
  }
  return event;
}

function findRowDataFromId(eventid,ss)
{
  if(eventid != undefined)
  {
    colNames("app");
    var eventSheet = ss.getSheetByName(RESPONSE_SHEET);
    var idRange = eventSheet.getRange(2,COL_EVENTID,eventSheet.getLastRow()).getValues();
    var eventRow = -1;
    for(var i=0;i<idRange.length;i++)
    {
      if(idRange[i] == eventid)
      {
        eventRow = i+2;
      }
    }
    if(eventRow == -1) {
      return eventRow;
    }
      
    var eventData = eventSheet.getRange(eventRow, 1, 1, eventSheet.getLastColumn()).getValues();
    eventData[0].unshift("");
    return formatRowData(eventData[0]);
  }
}

function getListObjectForUser(userEmail,filter,ss) {
  colNames("app");
  var dataArray = findRowsByUser(userEmail,filter,ss);  
  var headers = dataArray[0];
  var data = dataArray.slice(1,dataArray.length);
  var returnData = [];
  var returnHeaders = [];
  var eventIds = [];

  //filter headers by field list
  for(var p=0;p<fieldArrayList.length;p++) {
      returnHeaders.push(fieldArrayListLabels[p]);
  }

  //filter data by field list
  for(var o=0;o<data.length;o++) {
    returnData[o] = [];
    for(var c=0;c<fieldArrayList.length;c++) {
      if(fieldArrayList[c] == 31 && data[o][fieldArrayList[c]].length > LIST_CHAR_LIMIT) {
          returnData[o].push(determineNumerOfEvents(data[o][fieldArrayList[c]]));
      } else {
        returnData[o].push(data[o][fieldArrayList[c]].toString());
      }
    }
  }

  //create eventIds array
  for(var d=0;d<data.length;d++) {
    eventIds.push(data[d][COL_EVENTID]);
  }

  var dataObj = {
    "headers" : returnHeaders,
    "data"    : returnData,
    "eventIds": eventIds
  };
  return dataObj;
}

function trimArray(arr) {
	var end = arr.length-1;
    for(var i=end;i<0;i--){
      if(arr[i][0] == "") 
        { end--; } 
      else 
        { break; }
    }
    return arr.slice(0, end);
}

function findRowsByUser(userEmail,filter,ss)
{
  colNames("app");
  var eventSheet = ss.getSheetByName(RESPONSE_SHEET);
  var numRows = ss.getLastRow();
  var numCols = ss.getLastColumn();
  var matchingRowData = [];
  var adminName = lookupAdminName(userEmail,ss); 
  var secretaryEmails = findEmailByRole(ROLE_SECRETARY,ss);
  var superAdminEmail = findEmailByRole(ROLE_SUPER_ADMIN,ss);
  var maintenanceEmail = findEmailByRole(ROLE_MAINTENANCE,ss);
  var principalSecretaryEmail = findEmailByRole(ROLE_PRINCIPAL_SECRETARY,ss);  
  var dataRange = trimArray(eventSheet.getRange(2,1,numRows,numCols).getValues());
  
  for(var q=2;q<dataRange.length;q++)
  {
    //bump row data array over 1 to allow 
    //1-based counting to match COLNAMES schema
    dataRange[q].unshift("");

  //if secretary, maintenance or super user, only filter event rows by status
  if(secretaryEmails.indexOf(userEmail) != -1 || 
      userEmail == superAdminEmail || 
      userEmail == maintenanceEmail || 
      userEmail == principalSecretaryEmail)
  {
    if(filter == "All" || filter == undefined)
    {
      matchingRowData.push(formatRowData(dataRange[q]));
    }
    if(dataRange[q][COL_STATUS].indexOf(filter) > -1)
    {
      matchingRowData.push(formatRowData(dataRange[q]));
    }
  }

  //otherwise filter rows by user and filter
  else
  {
    if(dataRange[q][COL_ADMINNAME] == adminName)
    {
      if(filter == "All" || filter == undefined)
      {
        matchingRowData.push(formatRowData(dataRange[q]));      
      }      
      if(dataRange[q][COL_STATUS].indexOf(filter) > -1)
      {
        matchingRowData.push(formatRowData(dataRange[q]));
      }
    }    
  }
  
  }
  
  //sort data
  if(sort==7 || sort==13)
  {
    matchingRowData.sort(timeComparator); 
  }
  else if(sort==31)
  {
    matchingRowData.sort(eventDateComparator); 
  }
  else if(sort==32)
  {
    matchingRowData.sort(statusComparator); 
  }
  else
  {
    matchingRowData.sort(textComparator);  
  }

  //after sort, convert event date back to string
  for(var z=0;z<=matchingRowData.length-1;z++)
  {
    if(typeof matchingRowData[z][COL_ALLDATES] == "object")
    {
      matchingRowData[z][COL_ALLDATES] = matchingRowData[z][COL_ALLDATES].toLocaleDateString();
    }
  }

  matchingRowData = addColHeadersList(matchingRowData,eventSheet);  

  return matchingRowData;
}

function formatRowData(rowData)
{
  
  colNames("app");
  
  //format the date data
  rowData[COL_STARTTIME] = formatTime(rowData[COL_STARTTIME].toLocaleTimeString());
  rowData[COL_ENDTIME] = formatTime(rowData[COL_ENDTIME].toLocaleTimeString());
  rowData[COL_EVENTDATE] = rowData[COL_EVENTDATE].toLocaleDateString();
  
  if(rowData[COL_STATUS].indexOf(STATUS_PENDING) != -1)
  {
    var diff = new Date() - new Date(rowData[COL_TIMESTAMP]);
    var days = Math.round(diff / 86400000);             
    rowData[COL_STATUS] = rowData[COL_STATUS] + ": " + days + " days old";
  }

  //testing data types - calling toLocaleDateString on string crashes it
  //and can't call toLocaleDateString on built string for repeating event
  if(typeof rowData[COL_LASTEVENTDAYS] == "object")
  {
    rowData[COL_LASTEVENTDAYS] = rowData[COL_LASTEVENTDAYS].toLocaleDateString(); 
  }  
  else if(typeof rowData[COL_LASTEVENTWEEKS] == "object")
  {
    rowData[COL_LASTEVENTWEEKS] = rowData[COL_LASTEVENTWEEKS].toLocaleDateString();
  }


  return rowData;

}


function addColHeadersList(dataArray,eventSheet)
{
  var colHeaders = eventSheet.getRange(1,1,1,eventSheet.getLastColumn()).getValues();
  dataArray.unshift(colHeaders[0]);
  dataArray[0].unshift("");
  return dataArray;
}

function addColHeadersItem(dataArray,eventSheet)
{
  var colHeaders = eventSheet.getRange(1,1,1,eventSheet.getLastColumn()).getValues();  
  var newArray = [];
  newArray[0] = colHeaders[0];
  newArray[1] = dataArray;  
  newArray[0].unshift("");
  return newArray;
}

function formatTime(time)
{
  if(time.lastIndexOf(":")> 3)
  {
    var c = time.indexOf("AM");
    if(c==-1)
    {
      c=time.indexOf("PM");
    }
    var AMPM = time.substring(c,c+2); 
    time = time.substring(0,time.lastIndexOf(":"));
    time += '\xa0' + AMPM;
  }

  return time;
}

//for roles with a single person
function findEmailByRole(role,ss)
{  
  var adminSheet = ss.getSheetByName("Admins");  
  var admins = adminSheet.getDataRange().getValues();

  for(var a=0;a<admins.length;a++)
  {
    if(admins[a][2] == role)
    {
      return admins[a][1];
    }
  }
}

//for roles with multiple individuals 
function findEmailsByRole(role,ss)
{  
  var adminSheet = ss.getSheetByName("Admins");  
  var admins = adminSheet.getDataRange().getValues();
  var emails = [];

  for(var a=0;a<admins.length;a++)
  {
    if(admins[a][2] == role)
    {
      emails.push(admins[a][1]);
    }
  }
  return emails;
}

function findCategoryById(categoryId,ss) 
{
  var catSheet = ss.getSheetByName(CATEGORIES_SHEET);  
  var categories = catSheet.getDataRange().getValues();

  for(var c=0;c<categories.length;c++)
  {
    if(categories[c][1] == categoryId)
    {
      return categories[c][0];
    }
  }
  return "Other Events"
}

function lookupCategoryId(category,ss) {
  var catSheet = ss.getSheetByName(CATEGORIES_SHEET);  
  var categories = catSheet.getDataRange().getValues();
  
  for(var c=0;c<categories.length;c++)
  {
    if(categories[c][0] == category)
    {
      return categories[c][1];
    }
  }
  //no matching category found
  return 8;
}

//only works for initial submission
function getEditUrl() 
{
  var form = FormApp.openById(FORM_ID);
  var responses = form.getResponses();
  
  if(typeof responses === undefined)
  {
    return "";
  }  
  else
  {
    return responses[responses.length-1].getEditResponseUrl();  
  }
}

//only works for initial submission
function getFormResponseId() 
{
  var form = FormApp.openById(FORM_ID);
  var responses = form.getResponses();
  
  if(typeof responses === undefined)
  {
    return "";
  }  
  else
  {
    return responses[responses.length-1].getId();  
  }
}

function lookupAdminEmails(adminName,ss) {
  var adminSheet = ss.getSheetByName("Admins");  
  var admins = adminSheet.getDataRange().getValues();
  var emails = [];
  var d = 0;
  
  for(var q=0;q<admins.length;q++)
  {
    if(admins[q][0] == adminName)
    {
      emails[d] = admins[q][1];
      d++;
    }
  }    
  return emails;
}

function lookupAdminName(adminEmail,ss) {
  var adminSheet = ss.getSheetByName("Admins");  
  var admins = adminSheet.getDataRange().getValues();
  
  for(var q=0;q<admins.length;q++)
  {
    if(admins[q][1] == adminEmail)
    {
      return admins[q][0];
    }
  }    
}

function buildCalendarUrl(eventDate)
{
  var z = eventDate;
  var year = z.substring(z.length-4,z.length); 
  var day = z.substring(0,z.indexOf("/"));
  var month = z.substring(z.indexOf("/")+1,z.lastIndexOf("/"));
  
  if(day.length==1)
  {
    day = "0" + day;
  }
  if(month.length==1)
  {
    month = "0" + month;  
  }
  
  var dateString = year + day + month;
    
  // **** PRODUCTION CALENDAR *******
  return "https://www.google.com/calendar/embed?src=" + PRIVATE_CALENDAR + "&mode=agenda&dates=" + dateString + "%2F" + CAL_VIEW_ENDDATE;

}

function determineNumerOfEvents(text) {
  var count = 0;

  for(var i=0;i<=text.length;i++)
  {              
    if(text.charAt(i) == ",") { count++; }
  }
  
  return count + " event dates.  " + LIMIT_REACHED_TEXT;
}

var months = {
    January: 1,
    February: 2,
    March: 3,
    April: 4,
    May: 5,
    June: 6,
    July: 7,
    August: 8,
    September: 9,
    October: 10,
    November: 11,
    December: 12
};
