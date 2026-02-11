function VAO_water_generate(gl:any, programInfo:any):any {
   
	//地面边界的顶点属性
	const ground_length = 10;
	const VAO_ground = gl.createVertexArray();
	gl.bindVertexArray(VAO_ground);
	const VBO_ground = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, VBO_ground);
	{
	let ground = [
		ground_length, -1.1, ground_length, 0, 1, 0,
		-ground_length, -1.1, ground_length, 0, 1, 0,
		-ground_length, -1.1, -ground_length, 0, 1, 0,
		
		ground_length, -1.1, ground_length, 0, 1, 0,
		-ground_length, -1.1, -ground_length, 0, 1, 0,
		ground_length, -1.1, -ground_length, 0, 1, 0,
		
		
	];//顶点数据
		
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(ground), gl.STATIC_DRAW);
	}
	//顶点属性
	
	gl.vertexAttribPointer(
		programInfo.attribLocations.vertexPosition,
		3,
		gl.FLOAT,
		false,
		24,
		0,
	);
	gl.vertexAttribPointer(
		programInfo.attribLocations.normPosition,
		3,
		gl.FLOAT,
		false,
		24,
		12,
	);
	gl.enableVertexAttribArray(programInfo.attribLocations.vertexPosition);
	gl.enableVertexAttribArray(programInfo.attribLocations.normPosition);
	
    return VAO_ground;
}


export {VAO_water_generate};