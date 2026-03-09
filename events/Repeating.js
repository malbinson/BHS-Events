function determineDates(ss,dataRow) {    
  var startDate = new Date(dataRow[COL_EVENTDATE]);
  var endDate; 
  var daily = false;
  var weekly = false;

  if(dataRow[COL_LASTEVENTDAYS] != "")
  {
    endDate = new Date(dataRow[COL_LASTEVENTDAYS]);
    daily = true;
  }
  else if(dataRow[COL_LASTEVENTWEEKS] != "")
  {
    endDate = new Date(dataRow[COL_LASTEVENTWEEKS]);
    weekly = true;
  }
  else
  {
    Logger.log("ERROR - NO REPEATING END DATE");
  }

  var dates = createDatesArray(startDate,endDate,daily,weekly);  
  createRepeatEvents(ss,dataRow,dates,daily,weekly);    
}

function createDatesArray(startDate,endDate,daily,weekly,monthly)
{    
  let dates = [];
  let additionalDates = 0;
  
  while(startDate <= endDate) 
  { 
    if(daily)
    {
      if(startDate.getDay() > 0 && startDate.getDay() < 6)
      {
        dates.push(Date.parse(startDate));      
      }       

      //add weekend dates to hack around google's recurrence rules
      if(startDate.getDay() == 0 || startDate.getDay() == 6) {
        additionalDates++;
      }

      startDate.setDate(startDate.getDate() + 1);

    }

    if(weekly)
    {
      dates.push(Date.parse(startDate));      
      startDate.setDate(startDate.getDate() + 7);
    }

    if(monthly){
      //is this just for the display?
    }
  }
  return [dates,additionalDates];
}

function createRepeatEvents(ss,dataRow,dates,daily,weekly) {  
  var privateCalendar = CalendarApp.getCalendarById(PRIVATE_CALENDAR);  
  var publicCalendar = CalendarApp.getCalendarById(PUBLIC_CALENDAR);  
  
  if(daily)  {
    var recurrence = CalendarApp.newRecurrence().addDailyRule().times(dates[0].length + dates[1])
      .addWeeklyExclusion().onlyOnWeekdays([CalendarApp.Weekday.SATURDAY, CalendarApp.Weekday.SUNDAY]);
  }
  if(weekly)  {
    var recurrence = CalendarApp.newRecurrence().addWeeklyRule().times(dates[0].length);
  }
  
  privateCalendar.createEventSeries(
    dataRow[COL_EVENTNAME],
    buildDate(dataRow[COL_EVENTDATE],dataRow[COL_STARTTIME]), 
    buildDate(dataRow[COL_EVENTDATE],dataRow[COL_ENDTIME]), 
    recurrence,  
    {description:createDetailedEventDescription(dataRow,ss),location:dataRow[COL_EVENTLOCATION]});  
  
  if(dataRow[COL_ISPUBLIC] == "Yes")
  {
    publicCalendar.createEventSeries(
      dataRow[COL_EVENTNAME],
      buildDate(dataRow[COL_EVENTDATE],dataRow[COL_STARTTIME]), 
      buildDate(dataRow[COL_EVENTDATE],dataRow[COL_ENDTIME]), 
      recurrence,  
      {description:createDetailedEventDescription(dataRow,ss),location:dataRow[COL_EVENTLOCATION]});    
  
//    no longer needed
//
//    for(var i=0;i<dates.length;i++) 
//    {  
//      copyToEventSheet(ss,dataRow,dates[i],nextEventId + i);      
//    }
  }
}



