// REJECTED
function eventRejected(eventId,currentUser) 
{
  colNames("full");
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);
  var responseSheet = ss.getSheetByName("Form Responses");
  var rowNumber = findRowNumberFromId(eventId,ss);  

  currentUser = currentUser.substring(0,currentUser.indexOf("@"));
  responseSheet.getRange(rowNumber,COL_STATUS).setValue(STATUS_REJECTED + " on " + new Date().toDateString() + " by " + currentUser);
  
  //get all rows and filter by id
  var dataRow = findRowDataFromId(eventId,ss);
  emailEventContact(dataRow);
  
  return true;
}

// APPROVED
function eventApproved(eventId,currentUser) 
{
  colNames("full");
  
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);
  var responseSheet = ss.getSheetByName(RESPONSE_SHEET);
  var eventSheet = ss.getSheetByName(EVENTS_SHEET);
  var rowNumber = findRowNumberFromId(eventId,ss);

  currentUser = currentUser.substring(0,currentUser.indexOf("@"));
  
  //time is in wrong time zone I think - let's moment format it as well
  responseSheet.getRange(rowNumber,COL_STATUS).setValue(STATUS_APPROVED + " on " + new Date().toDateString() + " by " + currentUser);

  var dataRow = findRowDataFromId(eventId,ss);
  
  if(MODE=="production")  {
    createAttachment(dataRow, ss);
  }
  
  var calendarArray = [
    dataRow[COL_EVENTNAME],
    createDetailedEventDescription(dataRow,ss),
    dataRow[COL_EVENTLOCATION],
    dataRow[COL_EVENTDATE],
    dataRow[COL_STARTTIME],
    dataRow[COL_ENDTIME],
    dataRow[COL_ISPUBLIC]
  ];

  //kicks off repeating event workflow
  if(dataRow[COL_ISREPEATING].indexOf("Does Not Repeat") == -1) 
  {
    determineDates(ss,dataRow);     
  } 
  else
  {
    createCalendarEvents(calendarArray);   
  }
      
  emailEventContact(dataRow);

  //send email to OCI if safety officers are required 
  if(dataRow[COL_SAFETYOFFICERS] == "Yes")
  {
    var ociEmail = findEmailByRole("OCI",ss);
    alertOCI(ociEmail,dataRow);
  }

  //send email to technology if a projector or PA is required 
  if(dataRow[COL_ITEMSNEEDED].indexOf("PA System")>-1 || dataRow[COL_ITEMSNEEDED].indexOf("Video Projector")>-1)
  {
    var technologyEmails = findEmailsByRole("technology",ss);
    alertTechnology(technologyEmails,dataRow);
  }

  return true;
}    
    
//c[COL_EVENTNAME,COL_EVENTDESC,COL_EVENTLOCATION,COL_EVENTDATE,COL_STARTTIME,COL_ENDTIME,COL_ISPUBLIC]
function createCalendarEvents(c)
{    
  var privateCalendar = CalendarApp.getCalendarById(PRIVATE_CALENDAR);  
  var publicCalendar = CalendarApp.getCalendarById(PUBLIC_CALENDAR);  
  var startDate = buildDate(c[3],c[4]);
  var endDate = buildDate(c[3],c[5]);

  //if approved for public calendar
  if(c[6] == "Yes")
  {
    try {
      publicCalendar.createEvent(c[0],startDate,endDate,
        {location: c[2],description: c[1]});
      }  catch(err) { 
       Logger.log(ERR_INSUFF_CAL_RIGHTS + err.message);
      }
   }

    try {
      var x = privateCalendar.createEvent(c[0],startDate,endDate,
        {location: c[2],description: c[1]});
    }  catch(err) { 
       Logger.log(ERR_INSUFF_CAL_RIGHTS + err.message);
    }

}

//convert date/time strings into JS Date Object
//can Moment.js do this??
function buildDate(date,time)
{
  var year = date.substring(date.length-4,date.length);
  var day = date.substring(date.indexOf(" ")+1,date.indexOf(","));
  var month = months[date.substring(0,date.indexOf(" "))];
  var hour = time.substring(0,time.indexOf(":"));

  if(time.indexOf("PM") != -1)
  {
    if(hour<12)
    {
      var pmHour = Number(hour);
      hour = pmHour + 12;
    }
  }
  var minute = time.substring(time.indexOf(":")+1,time.indexOf(":")+3);  
  var eventDate = new Date(year,month-1,day,hour,minute); 

  return eventDate;
}

function createDetailedEventDescription(dataRow,ss)
{
  var desc = dataRow[COL_EVENTDESC];
  desc += "\n" + "Event Contact Name: " + dataRow[COL_CONTACTNAME];
  desc += "\n" + "Event Contact Email: " + dataRow[COL_CONTACTEMAIL];
  desc += "\n" + "Items Needed: " + dataRow[COL_ITEMSNEEDED];
  desc += "\n" + "Safety Officers Required: " + dataRow[COL_SAFETYOFFICERS];
  desc += "\n" + "Approximate Number of Attendees: " + dataRow[COL_ATTENDEES];
  desc += "\n" + "Category: " + findCategoryById(dataRow[COL_CATID],ss);  
  return desc;
}

/* FORWARDRED
function eventForwarded(eventId,currentUser)
{
  colNames("full");
  var ss = SpreadsheetApp.openById(SPREADSHEET_KEY);
  var responseSheet = ss.getSheetByName("Form Responses");
  var rowNumber = findRowNumberFromId(eventId,ss);  
  var rowData = findRowDataFromId(eventId,ss);  

  currentUser = currentUser.substring(0,currentUser.indexOf("@"));
  var statusString = STATUS_FORWARDED + " to " + rowData[COL_ADMINNAME] + " on " + new Date().toDateString() + " by " + currentUser;
  responseSheet.getRange(rowNumber,COL_STATUS).setValue(statusString);
  
  var adminEmails = lookupAdminEmails(rowData[COL_ADMINNAME],ss);
  var editUrl = rowData[COL_EDITURL];
  var calendarUrl = rowData[COL_CALENDARURL];
  
  sendAdminEmail(editUrl,adminEmails,eventId,calendarUrl,rowData);
}
*/
