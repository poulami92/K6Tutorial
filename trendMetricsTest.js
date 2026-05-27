import http from 'k6/http'
import {sleep} from 'k6'
import {Trend} from 'k6/metrics'

const pizzaResponseTime=new Trend('pizza_response_time')
const pizzaWaitingTime=new Trend('pizza_waiting_time')

export const options=
{
    vus : 3,
    duration : '10s',
    thresholds :
    {
        'pizza_response_time' : ['p(95)<10'],
        'pizza_waiting_time' : ['p(95)<200']
    }
}

export default function()
{
    
    const response= http.get('https://quickpizza.grafana.com/')

    pizzaResponseTime.add(response.timings.receiving)
    pizzaWaitingTime.add(response.timings.waiting)

    sleep(1)
    
}