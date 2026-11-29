import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
  //vus: 10,
  //duration: '30s',
  //interation: 50,

  // rump up and rump down
  stages: [
    {duration: '5s', target: 10},
    {duration: '10s', target: 10},
    {duration: '3s', target: 0}
  ],

  thresholds:{
    http_req_duration: ['avg<=200', 'p(95)<=1'],
    http_req_failed: ['rate<= 0.01']
  }
};

export default function() {
  let res = http.get('http://localhost:3000/status');
  check(res, { 
    "O status code deve ser 200": (res) => res.status === 200,
    "o tempo de duração deve ser < 220ms": (r) => r.timings.duration < 220
  });
  
  // thinking time
  sleep(1);
}
