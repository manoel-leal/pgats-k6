import http from 'k6/http';
import { sleep, check } from 'k6';
import exec from 'k6/execution';
import { SharedArray } from 'k6/data';
import { Trend, Counter, Rate } from 'k6/metrics';

const baseUrl = __ENV.BASE_URL || 'http://localhost:3000'

const postPetsDuration = new Trend('post_pet_duration');
const postPetReqs = new Counter('post_pets_reqs');
const postPetFailed = new Rate('post_pets_failed');

const pets = new SharedArray('pets', function() {
    return JSON.parse(open('./massaDeDados.json'));
})

export const options = {
  vus: 5,
  duration: '10s',
};

export function setup(){
      let resLogin = http.post(
      `${baseUrl}/login`,
      JSON.stringify({
        username: "tiago",
        password: "123456"
      }),
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
  
    );
  check(resLogin, { "status is 200": (res) => res.status === 200 });
  sleep(1);
  return resLogin.json('token')
}

// o valor data passado como argumento é o retorno do setup
export default function(data) { 
  
  // data driven
  const petType = pets[Math.floor(Math.random() * pets.length)].tipo
  
  let resPostPets = http.post(
      `${baseUrl}/pets`,
      JSON.stringify({
        name: `pet_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}`,
        type: petType
      }),
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${data}` 
        }
      }
  
    );
    check(resPostPets , { "status is 201": (res) => res.status === 201 });
    
    // Métricas
    postPetsDuration.add(resPostPets.timings.duration);
    postPetReqs.add(1)
    postPetFailed.add(resPostPets.status < 201 || resPostPets.status > 201)
    
    // thinking time
    sleep(1);
}
