import http from 'k6/http'
import {check, sleep} from 'k6'

export const options=
{
    stages :
    [
        {duration : '2s' , target : 2},
        {duration : '5s' , target : 5},
        {duration : '3s' , target : 0}
    ],
    
    thresholds :
    {
        'http_req_duration' : ['p(95)<400'],
        'http_req_failed' : ['rate<0.5'],
        'checks' : ['rate>0.9']
    }
}

export default function()
{
    const response=http.get('https://quickpizza.grafana.com/')
    check(response,
        {
            'check status 200' : function(res){return res.status===200},
            'check body has pizza' : function(res){return res.body.includes('pizza')}
        }
    )

    sleep(1)
}