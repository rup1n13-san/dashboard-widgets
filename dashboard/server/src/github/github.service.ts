import { Injectable } from '@nestjs/common';
// import { HttpService } from '@nestjs/axios';
import axios from 'axios';

@Injectable()
export class GithubService {
    async getDataRepo(repoName: string){
        const data = await axios.get('https://api.github.com');
        return{
            // name= data.name

        }
    }
}
