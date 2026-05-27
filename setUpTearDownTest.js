import http from 'k6/http'
import {check, sleep} from 'k6'

export const options=
{
    stages :
    [
        {duration : '2s' , target : 2},
        {duration : '3s' , target : 0}
    ],
    
    thresholds :
    {
        'http_req_duration' : ['p(95)<4000'],
        'http_req_failed' : ['rate<0.5'],
        'checks' : ['rate>0.9']
    }
}

export function setup()
{
   const apiCheck= http.get('https://quickpizza.grafana.com/')
   if(apiCheck.status===0)
   {
    console.log('API unreachable')
    throw new Error('API not available')
   }

   const testTime ={
    'startTime' : new Date().toISOString()
   }

   return testTime
}

export default function(data)
{
    console.log('Test started '+data.startTime)
    const response=http.get('https://quickpizza.grafana.com/')
    check(response,
        {
            'check status 200' : function(res){return res.status===200},
            'check body has pizza' : function(res){return res.body.includes('pizza')}
        }
    )

    sleep(1)
    data.endTime = new Date().toISOString()
    console.log('Test ended '+data.endTime)
}

export function tearDown(data)
{
    console.log('clearing data')
}   