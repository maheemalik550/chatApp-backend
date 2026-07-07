import { ApiProperty } from '@nestjs/swagger';

export class SignupDto {
  @ApiProperty({
    example: 'Maheen Malik',
    description: 'User full name',
  })
  name: string;

  @ApiProperty({
    example: 'maheen@gmail.com',
    description: 'User email',
  })
  email: string;

  @ApiProperty({
    example: '12345678',
    description: 'User password',
  })
  password: string;
}


export class LoginDto {
  @ApiProperty({
    example: 'maheen@gmail.com',
  })
  email: string;

  @ApiProperty({
    example: '12345678',
  })
  password: string;
}