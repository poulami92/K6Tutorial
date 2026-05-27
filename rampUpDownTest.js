import http from 'k6/http'
import {sleep} from 'k6'

export const options=
{
    stages :
    [
        {duration : '2s' , target : 2},
        {duration : '5s' , target : 5},
        {duration : '3s' , target : 0}
    ]
}

export default function()
{
    http.get('https://quickpizza.grafana.com/')
    sleep(1)
}