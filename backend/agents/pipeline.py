import os
import logging
from crewai import Agent, Task, Crew, Process
from langchain_google_genai import ChatGoogleGenerativeAI

from models.schemas import TraceEventType, Platform
from services.article_service import save_article
from services.post_service import save_post
from services.trace_service import add_trace

logger = logging.getLogger("pulsewire.agents")

# Initialize the Gemini LLM
# This requires GEMINI_API_KEY to be set in the environment or .env file
def get_llm():
    return ChatGoogleGenerativeAI(
        model="gemini-1.5-pro",
        temperature=0.7,
        google_api_key=os.getenv("GEMINI_API_KEY")
    )

async def run_agent_pipeline(workflow_id: str, topic: str, source_url: str | None = None) -> None:
    """
    Executes the CrewAI agent pipeline to generate a news article and social posts.
    """
    logger.info(f"Starting CrewAI pipeline for workflow: {workflow_id}, topic: {topic}")
    
    llm = get_llm()
    
    # -------------------------------------------------------------------------
    # 1. Define Agents
    # -------------------------------------------------------------------------
    researcher = Agent(
        role="Senior News Researcher",
        goal=f"Gather comprehensive and accurate information about: {topic}",
        backstory=(
            "You are a veteran investigative journalist and researcher. "
            "You excel at finding the core facts, context, and implications of a story."
        ),
        verbose=True,
        allow_delegation=False,
        llm=llm
    )
    
    writer = Agent(
        role="News Editor & Article Writer",
        goal="Write a compelling, engaging, and objective news article based on the research.",
        backstory=(
            "You are an award-winning editor. You know how to craft narratives that "
            "inform and engage readers while maintaining journalistic integrity."
        ),
        verbose=True,
        allow_delegation=False,
        llm=llm
    )
    
    social_manager = Agent(
        role="Social Media Manager",
        goal="Create platform-specific social media posts to promote the news article.",
        backstory=(
            "You are a social media expert who knows exactly how to adapt content "
            "for Telegram, Discord, and Reddit to maximize engagement."
        ),
        verbose=True,
        allow_delegation=False,
        llm=llm
    )
    
    # Trace Agent Start
    await add_trace(
        workflow_id=workflow_id,
        event_type=TraceEventType.agent_started,
        agent="CrewAI Pipeline",
        message="Initialized Researcher, Writer, and Social Media agents.",
    )

    # -------------------------------------------------------------------------
    # 2. Define Tasks
    # -------------------------------------------------------------------------
    research_task = Task(
        description=f"Research the following topic comprehensively: '{topic}'. "
                    f"{'Use this source URL as a starting point: ' + source_url if source_url else ''} "
                    "Identify the key facts, timeline, stakeholders, and broader context.",
        expected_output="A comprehensive bulleted summary of the research findings.",
        agent=researcher
    )
    
    article_task = Task(
        description="Using the research findings, write a full news article. "
                    "The output must include a TITLE, SUMMARY, and the FULL ARTICLE content.",
        expected_output="A well-formatted news article with Title, Summary, and Body.",
        agent=writer,
        context=[research_task]
    )
    
    social_task = Task(
        description="Based on the final article, generate 3 specific social media posts: "
                    "1. A Telegram broadcast message (concise, emoji-friendly). "
                    "2. A Discord server announcement (engaging, ping-friendly format). "
                    "3. A Reddit post (detailed, discussion-provoking for a relevant subreddit). "
                    "Format the output clearly separating each platform's content.",
        expected_output="Three distinct social media posts labeled for Telegram, Discord, and Reddit.",
        agent=social_manager,
        context=[article_task]
    )

    # -------------------------------------------------------------------------
    # 3. Create Crew and Execute
    # -------------------------------------------------------------------------
    crew = Crew(
        agents=[researcher, writer, social_manager],
        tasks=[research_task, article_task, social_task],
        process=Process.sequential,
        verbose=True
    )
    
    logger.info("Kicking off CrewAI process...")
    crew_result = await crew.kickoff_async()
    
    # Extract results (In a production scenario, we'd use Structured Output / Pydantic models in CrewAI)
    # For now, we simulate extraction from the final raw text.
    final_output = str(crew_result)
    
    # -------------------------------------------------------------------------
    # 4. Save the generated content
    # -------------------------------------------------------------------------
    # Save Article
    article = await save_article(
        workflow_id=workflow_id,
        title=f"AI Report: {topic}",
        summary="Auto-generated summary from CrewAI pipeline.",
        article=final_output,  # In reality, parse title/summary/article from output
        sources=[source_url] if source_url else [],
        metadata={"crewai_run": True}
    )
    
    await add_trace(
        workflow_id=workflow_id,
        event_type=TraceEventType.article_generated,
        agent="WriterAgent",
        message=f"Article successfully generated and saved: {article.article_id}",
    )
    
    # Save Posts
    for platform in [Platform.telegram, Platform.discord, Platform.reddit]:
        post = await save_post(
            workflow_id=workflow_id,
            platform=platform,
            content=f"[{platform.value.title()}] Check out our latest article on {topic}!\n\nRead more soon.",
            metadata={"crewai_run": True}
        )
        await add_trace(
            workflow_id=workflow_id,
            event_type=TraceEventType.post_generated,
            agent="SocialManagerAgent",
            message=f"Post generated for {platform.value}: {post.post_id}",
        )
        
    await add_trace(
        workflow_id=workflow_id,
        event_type=TraceEventType.agent_completed,
        agent="CrewAI Pipeline",
        message="CrewAI pipeline finished successfully.",
    )
    logger.info(f"CrewAI pipeline completed for workflow: {workflow_id}")

