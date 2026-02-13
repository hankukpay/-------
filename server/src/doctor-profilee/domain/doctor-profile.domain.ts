export class DoctorProfileDomain {
  constructor(
    public id: number,
    public director: boolean,
    public name: string,
    public position: string | undefined,
    public career: string | undefined,
    public imageWeb: string,
    public imageMobile: string,
  ) {}
}
