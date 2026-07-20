import os
import glob
import json
import cv2

def optimize_videos():
    videos_dir = "videos"
    frames_dir = "frames"
    
    # Ensure frames base directory exists
    if not os.path.exists(frames_dir):
        os.makedirs(frames_dir)
        
    video_files = glob.glob(os.path.join(videos_dir, "*.mp4"))
    
    if not video_files:
        print("No .mp4 files found in the 'videos' folder. Please add them and run this script again.")
        return
        
    config_data = {}
    
    for video_path in video_files:
        # Get filename without extension
        basename = os.path.basename(video_path)
        feature_name = os.path.splitext(basename)[0]
        
        print(f"Processing {basename}...")
        
        # Create output directory for this feature's frames
        out_dir = os.path.join(frames_dir, feature_name)
        if not os.path.exists(out_dir):
            os.makedirs(out_dir)
            
        # Open video
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            print(f"Error: Could not open {video_path}")
            continue
            
        frame_count = 0
        while True:
            ret, frame = cap.read()
            if not ret:
                break
                
            frame_count += 1
            
            # Optional: Resize if the video is massive (e.g. 4K) to save browser RAM. 
            # We'll limit width to 1920px max.
            height, width = frame.shape[:2]
            if width > 1920:
                scale = 1920 / width
                frame = cv2.resize(frame, (1920, int(height * scale)), interpolation=cv2.INTER_AREA)
                
            # Save frame as high-quality JPEG
            out_path = os.path.join(out_dir, f"frame_{frame_count:04d}.jpg")
            # Compress slightly to balance quality/speed (quality 85 is great for web)
            cv2.imwrite(out_path, frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
            
        cap.release()
        
        # Store in config
        config_data[feature_name] = frame_count
        print(f"  -> Extracted {frame_count} frames to {out_dir}/")
        
    # Write frames_config.js for the website's javascript to read directly without fetch (Bypasses local file:// CORS)
    js_dir = "js"
    if not os.path.exists(js_dir):
        os.makedirs(js_dir)
        
    config_path = os.path.join(js_dir, "frames_config.js")
    with open(config_path, "w") as f:
        f.write("const frameConfig = " + json.dumps(config_data, indent=4) + ";\n")
        
    print(f"\nDone! Successfully processed {len(video_files)} videos.")
    print("The website is now ready for zero-lag canvas scrubbing!")

if __name__ == "__main__":
    optimize_videos()
