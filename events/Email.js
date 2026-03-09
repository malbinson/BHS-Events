function sendContactResponseEmail(rowData,allDates)
{
  Logger.log(rowData);
  
  MailApp.sendEmail(rowData[COL_CONTACTEMAIL], "BHS Event Added or Edited: " + rowData[COL_EVENTNAME],"",
                    {
                    name:"BHS Event Approval System",
                    replyTo:rowData[COL_CONTACTEMAIL],
                    htmlBody: "This event has been created or updated by:<b> " + rowData[COL_CONTACTEMAIL] + "</b>" + 
                    "<br>on " + rowData[COL_TIMESTAMP] + "<br><br>" + buildMailTable(rowData,allDates)  
                    });   
}

function sendEventEmails(editUrl,emails,eventId,calendarUrl,allDates,rowData)
{
  for(var i=0; i < emails.length; i++)
  {
    if(emails[i] != "" && MODE == "production")
    { 
      MailApp.sendEmail(emails[i], "BHS Event Approval Request: " + rowData[COL_EVENTNAME],
                        "BHS Event Request has been made.  Please go to\n\n" + 
                         APP_URL_LIST + "\n\n" + 
                        "To approve. \n\n" +
                        "You can view the BHS Calendar here:\n\n" + calendarUrl,
                        {
                          name:"BHS Event Approval System",
                          replyTo:rowData[COL_CONTACTEMAIL],
                          htmlBody:  
                        "<p><h1><a href='" + APP_URL + "?pageView=item&eventid=" + eventId + "'> Approve or Deny the Request</a></h1>" +
                        "<p><h2><a href='" + APP_URL_LIST_FILTER_PENDING + "'> View the List of all Pending Events</a></h2>" +
                        "<p><h2><a href='" + calendarUrl + "'> View the Calendar for " + rowData[COL_EVENTDATE] + "</a></h2>" +
                        "<p><h2><a href='" + editUrl + "'> Edit this Event</a></h2>" +
                        "<br><br>" + 
                        buildMailTable(rowData,allDates) 
                        });
     }
   }                  
}

function alertOCI(email,dataRow)
{    
  if(email != "" && MODE == "production")
  {
    MailApp.sendEmail(email, "BHS Event Requires Safety Officers",
                    "A BHS Event Request has been made that requires Safety Officers." + 
                    "To view the request. \n\n" +
                    "You can view the event here:\n\n" + dataRow[COL_CALENDARURL],
                    {
                      name:dataRow[COL_CONTACTNAME],
                      replyTo:dataRow[COL_CONTACTEMAIL],
                      htmlBody:  
                    "<p>An event request requiring Safety Officers has been approved." +
                    "<p><h1><a href='" + dataRow[COL_CALENDARURL] + "'> View the calendar here</a></h1>" +
                    "<br><br>" + 
                    buildMailTable(dataRow,dataRow[31])
                    });
   }
}

function alertTechnology(emails,dataRow)
{    
  for(var i=0; i < emails.length; i++)
  {
    if(emails[i] != "" && MODE == "production")
    { 
      MailApp.sendEmail(emails[i], "BHS Event Requires Items",
                      "A BHS Event Request has been made that requires technology setup." + 
                      "To view the request. \n\n" +
                      "You can view the calendar here:\n\n" + dataRow[COL_CALENDARURL],
                      {
                        name:dataRow[COL_CONTACTNAME],
                        replyTo:dataRow[COL_CONTACTEMAIL],
                        htmlBody:  
                      "<p>An event request requiring maintenance setup has been approved." +
                      "<p><h1><a href='" + dataRow[COL_CALENDARURL] + "'> View the calendar here</a></h1>" +
                      "<br><br>" + 
                      buildMailTable(dataRow,dataRow[31])
                      });                    
    }
  }
}

function emailEventContact(dataRow)
{
  if(dataRow[COL_CONTACTEMAIL] != "" && MODE == "production")
  {
    MailApp.sendEmail(dataRow[COL_CONTACTEMAIL], 
                    "BHS Event " + dataRow[COL_STATUS], 
                    "Your event " + dataRow[COL_EVENTNAME] + " has been moved to status: " + dataRow[COL_STATUS] + " by " + dataRow[COL_ADMINNAME] + "." + 
                    "You can view the calendar here:\n\n" + dataRow[COL_CALENDARURL],
                    {
                      name:dataRow[COL_CONTACTNAME],
                      replyTo:dataRow[COL_CONTACTEMAIL],
                      htmlBody:  

                    "<p>Your event " + dataRow[COL_EVENTNAME] + " has been moved to status: " + dataRow[COL_STATUS] + "." + 
                    "<p><h1><a href='" + dataRow[COL_CALENDARURL] + "'> View the calendar here</a></h1>" +
                    "<br><br>" + 
                    buildMailTable(dataRow,dataRow[31])
                    });             
  }
}

function sendAdminReminderEmail(dataRow,ss,remindDays)
{
  if(MODE == "production")
  {
    var email = lookupAdminEmails(dataRow[COL_ADMINNAME],ss);
    
    MailApp.sendEmail(email,"Reminder: You Have Events to Approve", 
                    "The BHS Event Request: " + dataRow[COL_EVENTNAME] + " has been been in Pending status for more than seven days.  Please go to\n\n" + 
                     APP_URL + "\n\n" + 
                    "To approve, edit or reject this event. \n\n",
                    {
                      name:"BHS Event Approval System",
                      replyTo:dataRow[COL_CONTACTEMAIL],
                      htmlBody:  
                    "<p><h1>The BHS Event: " + dataRow[COL_EVENTNAME] + " has been been in Pending status for " + remindDays + " or more days.  Please go to\n\n" + 
                    "<p><a href='" + APP_URL + "?pageView=item&eventid=" + dataRow[COL_EVENTID] + "'>Event Approval</a></h1>" +
                    "To approve, edit or reject this event. \n\n" +
                    "<p><h2><a href='" + APP_URL_LIST_SORT_STATUS + "'> View the List of all your Events</a></h2>"
                    });                    
  }

}
