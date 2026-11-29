import http from 'k6/http';
import { sleep, check } from 'k6';
import exec from 'k6/execution';

export const options = {
  vus: 5,
  duration: '5s',
};

export default function () {
  let res = http.post(
    'http://localhost:3000/register',
    JSON.stringify({
      username: `usuario_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`,
      password: "123456"
    }),
    {
      headers: {
        'Content-Type': 'application/json'
      }
    }

  );
  check(res, { "status is 201": (res) => res.status === 201 });
  sleep(1);
}
