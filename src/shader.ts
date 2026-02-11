//着色器代码


const vertice_firework_source: string = `#version 300 es
	precision mediump float;
	in vec2 aPos;
in vec3 instance_direction;

out vec4 firework_color;

uniform mat4 pers_and_rotate;
uniform float time_fire;
//uniform mat4 rota;
uniform mat4 rota_c;//逆元操作

uniform vec3 color_firework;
uniform float rand_velocity;
uniform float rand_position;
uniform float rand_explode;
uniform float size;//用于渲染轨迹时使用
uniform float seed;//用于方向与速度发生随机偏移

float pos_in_g(float velocity_0, float g, float time){//重力计算
	return (2.0 * velocity_0 - g * time) * time / 2.0;
}

float pos_in_g_drag(float velocity_0, float g, float time, float drag){//有阻力情况下计算
	float tmp_c = velocity_0 - g / drag;

	return tmp_c * (exp(drag * time) - 1.0) / (drag) + g / drag *  time;
}

void main()
{
	vec3 pos_firework = vec3(aPos.xy * 0.005 * size, 0);
	vec3 pos_offset = vec3(0,0,0);
	
	float velocity_up = 0.5 + rand_velocity * 0.2;//初始速度
	const float time_up = 1.0;//上升时间
	const float g = 0.3;//重力加速度
	const float drag = -2.0;//空气阻力系数
	float height = pos_in_g(velocity_up, g, time_up);//最大高度
	
	float amp_explode = 0.5 + rand_explode * 0.2;//爆炸力度
	vec3 explode_velo = instance_direction * amp_explode;//爆炸初速度

	//随机种子处理
	float rand_num = seed * instance_direction.x * instance_direction.z;
	vec3 rand_offset;
	rand_offset.x = rand_num - floor(rand_num);
	rand_offset.y = rand_offset.x * 10.0 - floor(rand_offset.x * 10.0);
	rand_offset.z = rand_offset.y * 10.0 - floor(rand_offset.y * 10.0);
	explode_velo += (vec3(rand_offset) - vec3(0.5)) * 0.05;//***************** 设置加入随机偏移的大小
	

	//判断状态
	if(time_fire < 1.0){
		pos_offset = vec3(0.0, pos_in_g(velocity_up, g, time_fire), 0.0);
	}else{
		float time_tmp = time_fire - 1.0;
		
		//pos_offset = vec3(explode_velo.x * time_tmp, pos_in_g(explode_velo.z, g, time_tmp) + height, explode_velo.y * time_tmp);
		pos_offset = vec3(
		explode_velo.x * (exp(drag * time_tmp) - 1.0) / (drag), 
		pos_in_g_drag(explode_velo.z, g, time_tmp, drag) + height,
		explode_velo.y * (exp(drag * time_tmp) - 1.0) / (drag)
		);

		pos_firework *= 1.0 - pow(time_tmp * 0.5, 4.0);//随时间推移 大小会降低****修改停留时间

	}
	//加入随机偏移
	gl_Position = pers_and_rotate * (vec4(pos_offset, 1.0) + rota_c * vec4(pos_firework, 0) + vec4(2.0 * rand_position - 1.0, -0.0, -1.2, 0));
	
	//颜色
	firework_color = vec4(color_firework, 1.0);//hdr
	
}
	`;
const fragment_firework_source: string = `#version 300 es
	precision mediump float;
	in vec4 firework_color;
	out vec4 FragColor;
	void main(){
		FragColor = firework_color;
	}
	`;


//默认缓冲用于渲染纹理的着色器
const vertice_rect_source: string = `#version 300 es
	in vec4 aPos_n_texcoord;//坐标和纹理坐标
	out vec2 coord_tex;
	void main(){
		gl_Position = vec4(aPos_n_texcoord.xy, 1.0, 1.0);
		coord_tex = aPos_n_texcoord.zw;
	}
	`;
const fragment_rect_source: string = `#version 300 es
	precision mediump float;
	in vec2 coord_tex;
	out vec4 FragColor;

	uniform sampler2D Tex_hdr;
	uniform sampler2D Tex_blur;
	void main(){
		FragColor =  vec4(texture(Tex_hdr, coord_tex).xyz + texture(Tex_blur, coord_tex).xyz, 1);
	}
	`;


//blur 着色器
const fragment_blur_downsample_source: string = `#version 300 es
	precision mediump float;
	in vec2 coord_tex;
	out vec4 FragColor;

	uniform vec2 span_pixel;
	uniform sampler2D Tex_hdr;
	void main(){
		vec3 sum = texture(Tex_hdr, coord_tex).xyz * 4.0;

		sum += texture(Tex_hdr, coord_tex + vec2(span_pixel.x, span_pixel.y)).xyz;
		sum += texture(Tex_hdr, coord_tex + vec2(-span_pixel.x, -span_pixel.y)).xyz;
		sum += texture(Tex_hdr, coord_tex + vec2(-span_pixel.x, span_pixel.y)).xyz;
		sum += texture(Tex_hdr, coord_tex + vec2(span_pixel.x, -span_pixel.y)).xyz;

		FragColor =  vec4(sum * 0.125, 1.0);

	}
	`;

const fragment_blur_upsample_source: string = `#version 300 es
	precision mediump float;
	in vec2 coord_tex;
	out vec4 FragColor;

	uniform vec2 span_pixel;
	uniform sampler2D Tex_hdr;
	void main(){
		vec3 sum = vec3(0.0);

		sum += texture(Tex_hdr, coord_tex + vec2(span_pixel.x, span_pixel.y)).xyz * 2.0;
		sum += texture(Tex_hdr, coord_tex + vec2(-span_pixel.x, -span_pixel.y)).xyz * 2.0;
		sum += texture(Tex_hdr, coord_tex + vec2(-span_pixel.x, span_pixel.y)).xyz * 2.0;
		sum += texture(Tex_hdr, coord_tex + vec2(span_pixel.x, -span_pixel.y)).xyz * 2.0;
		sum += texture(Tex_hdr, coord_tex + vec2(span_pixel.x * 2.0, 0.0)).xyz;
		sum += texture(Tex_hdr, coord_tex + vec2(-span_pixel.x * 2.0, 0.0)).xyz;
		sum += texture(Tex_hdr, coord_tex + vec2(0.0, span_pixel.y * 2.0)).xyz;
		sum += texture(Tex_hdr, coord_tex + vec2(0.0, -span_pixel.y * 2.0)).xyz;

		FragColor =  vec4(sum * 0.0833, 1.0);

	}
	`;



//water着色器代码	
const vertex_water_source = `#version 300 es
	precision mediump float;
	in vec3 aPos;
	in vec3 norm;
	
	uniform mat4 vertex_trans;
	
	out vec3 position;//位置
	//out vec3 position;//位置，世界坐标
	
	
	void main()
	{
		

		//vec4 positiontmp = vec4(aPos, 1.0) + vec4(move, 0.0);
		//gl_Position = pers*rota*positiontmp;
		vec4 temp = vertex_trans * vec4(aPos, 1.0);
		position = aPos;
		gl_Position = temp;
		
	}
	
	`;
	
const fragment_water_source = `#version 300 es
	precision mediump float;
	in vec3 position;


	out vec4 FragColor;

	// 画布尺寸
	uniform vec2 u_resolution;
	//时间
	uniform float time;

	uniform sampler2D Tex_hdr;
	uniform sampler2D Tex_blur;
	
	void main()
	{
		//
		float k1 = sin((position.x + position.z) * 5.0 + time) * 0.1;
		float k2 = sin((position.x + position.z) * 5.0 + time) * 0.1;
		k1 += sin((position.x) * 5.0 + time) * 0.1;

		vec2 coord_tex = vec2(gl_FragCoord.x / u_resolution.x + k1, 1.0 - gl_FragCoord.y / u_resolution.y + k2);

		FragColor =  vec4(texture(Tex_hdr, coord_tex).xyz + texture(Tex_blur, coord_tex).xyz, 1);
	
	}
	
	`;
	

export { vertice_firework_source, fragment_firework_source, vertice_rect_source, fragment_rect_source, fragment_blur_downsample_source, fragment_blur_upsample_source ,
	vertex_water_source,fragment_water_source
};