import { Controller, Post, Body, UseGuards, Request, Ip } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AdminLoginDto, CustomerLoginDto, CustomerSignupDto } from './dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Authentication')
@Controller()
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('admin/login')
  @ApiOperation({ summary: 'Admin login' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async adminLogin(
    @Body() loginDto: AdminLoginDto,
    @Ip() ipAddress: string,
    @Request() req: any,
  ) {
    return this.authService.adminLogin(
      loginDto.email,
      loginDto.password,
      ipAddress,
      req.headers['user-agent'],
    );
  }

  @Public()
  @Post('customer/login')
  @ApiOperation({ summary: 'Customer login' })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async customerLogin(
    @Body() loginDto: CustomerLoginDto,
    @Ip() ipAddress: string,
    @Request() req: any,
  ) {
    return this.authService.customerLogin(
      loginDto.email,
      loginDto.password,
      ipAddress,
      req.headers['user-agent'],
    );
  }

  @Public()
  @Post('customer/signup')
  @ApiOperation({ summary: 'Customer signup' })
  @ApiResponse({ status: 201, description: 'Account created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async customerSignup(
    @Body() signupDto: CustomerSignupDto,
    @Ip() ipAddress: string,
    @Request() req: any,
  ) {
    return this.authService.customerSignup(
      signupDto.email,
      signupDto.password,
      signupDto.name,
      signupDto.phone,
      ipAddress,
      req.headers['user-agent'],
    );
  }
}

