import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WeatherService {
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.apiKey = this.configService.get<string>('OPENWEATHER_API_KEY') || '';
    this.baseUrl = 'https://api.openweathermap.org/data/2.5';
  }

  async getCurrentWeather(city: string): Promise<any> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/weather`, {
          params: {
            q: city,
            units: 'metric',
            appid: this.apiKey,
          },
        }),
      );

      return {
        city: data.name,
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      };
    } catch (error) {
      throw new BadRequestException(
        `Impossible de récupérer la météo pour ${city}`,
      );
    }
  }

  async getForecast(city: string, days: number = 5): Promise<any[]> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/forecast`, {
          params: {
            q: city,
            units: 'metric',
            appid: this.apiKey,
          },
        }),
      );

      const grouped = new Map<string, any[]>();

      data.list.forEach((item: any) => {
        const date = item.dt_txt.split(' ')[0];
        if (!grouped.has(date)) grouped.set(date, []);
        grouped.get(date)?.push(item);
      });

      return Array.from(grouped.entries())
        .slice(0, days)
        .map(([date, values]) => ({
          date,
          tempMin: Math.round(Math.min(...values.map((v) => v.main.temp_min))),
          tempMax: Math.round(Math.max(...values.map((v) => v.main.temp_max))),
          description: values[0].weather[0].description,
          icon: `https://openweathermap.org/img/wn/${values[0].weather[0].icon}@2x.png`,
        }));
    } catch (error) {
      throw new BadRequestException(
        `Impossible de récupérer les prévisions pour ${city}`,
      );
    }
  }
}
