import {check} from 'k6'
import {browser} from 'k6/browser'
import http from 'k6/http'

export const options=
{
   scenarios :
   {
     uiTest :
     {
        executor : 'shared-iterations',
        exec : 'browserTest',
        vus : 2,
        maxDuration : '1m',
        iterations : 4,
        options :
        {
            browser :
            {
                type : 'chromium',
                headless : false
            }
        }

     },

     backEndTest :
     {
        executor : 'constant-vus',
        exec : 'backEndTest',
        vus : 10,
        duration : '10s'
     }
   },

   thresholds :
    {
        'checks' : ['rate==1.0'],
        'browser_web_vital_lcp' : ['p(95)<4000'],
        'browser_web_vital_cls' : ['p(95)<0.1'],
        'browser_web_vital_fcp{url:https://rahulshettyacademy.com/client/#/auth/login}' : ['p(95)<4000']
    }

}

export async function browserTest()
{
    let browserContext=await browser.newContext()
    let page=await browserContext.newPage()
    await page.goto('https://rahulshettyacademy.com/client')

   const userEmail= page.locator('#userEmail');
   const userPassword= page.locator('#userPassword');
   const login= page.locator('#login');

   await userEmail.fill("Gpd@gmail.com")
   await userPassword.fill("Kolkata@1");
   await login.click();
   
   let successMessage = await page.locator('#toast-container').textContent()

   check(successMessage,
   {
    'check success message' : function(message){return message.includes('Login Successfully')}
   })
   
   await page.close()


}

export async function backEndTest()
{
     let response=http.get('https://rahulshettyacademy.com/client')
     check(response,
        {
            'check response code' : function(r){return r.status===200}
        }
     )
}