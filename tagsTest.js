import http from 'k6/http'
import {sleep} from 'k6'

export const options=
{
    vus : 3,
    duration : '10s',
    thresholds :
    {
        'http_req_duration{name : main}' : ['p(95)<400'],
        'http_req_duration{name : api}' : ['p(95)<400'],
        'http_req_failed{name : main}' : ['rate<0.3'],
        'http_req_failed{name : api}' : ['rate<0.3']

    }
}

export default function()
{
    http.get('https://quickpizza.grafana.com/',
        {
            tags: {name : 'main'}
        }
    )
    sleep(1)
    http.get('https://quickpizza.grafana.com/api/pizza',
        {
            tags: {name : 'api'}
        }
    )
    sleep(1)
}