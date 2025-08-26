from manim import *
import numpy as np

class GeneratedScene(Scene):
    def construct(self):
        # ---- Canvas Setup ----
        self.camera.background_color = "#1a1a2e"
        
        # Configuration for page management
        max_steps_per_page = 7
        current_page_steps = []
        page_number = 1
        
        # Title setup
        title = Tex("Step-by-Step Solution", color="#00d9ff", font_size=28)
        title.to_edge(UP, buff=0.3)
        
        # Show title
        self.play(Write(title), run_time=1.0)
        self.wait(0.2)

        # === GENERATED STEPS ===
        all_steps = []

        # Step 1: Visual Representation
        rectangle = Rectangle(height=3, width=6, color=BLUE)
        triangle = Triangle(color=RED).scale(1.5).rotate(90*DEGREES)
        triangle.next_to(rectangle, RIGHT, buff=0.5)
        
        step1_group = VGroup(
            rectangle,
            triangle,
            Tex(r"5 cm").next_to(rectangle, UP, buff=0.2),
            Tex(r"12 cm").next_to(rectangle, RIGHT, buff=0.2),
            Tex(r"A").next_to(rectangle, UP+RIGHT, buff=0.2),
            Tex(r"B").next_to(rectangle, DOWN+RIGHT, buff=0.2),
            Tex(r"C").next_to(rectangle, DOWN, buff=0.2)
        )
        step1_group.arrange(DOWN, aligned_edge=LEFT, buff=0.5)
        all_steps.append(Tex(r"STEP 1: Visual Representation of the Right-Angled Triangle").scale(0.8))
        all_steps.append(step1_group)


        # Step 2: Applying the Pythagorean Theorem
        all_steps.append(Tex(r"STEP 2: Applying the Pythagorean Theorem").scale(0.8))
        all_steps.append(MathTex(r"a^2 + b^2 = c^2", font_size=36))


        # Step 3: Substituting the given values
        all_steps.append(Tex(r"STEP 3: Substituting the given values (a = 5 cm, b = 12 cm)").scale(0.8))
        all_steps.append(MathTex(r"5^2 + 12^2 = c^2", font_size=36))


        # Step 4: Calculating the squares
        all_steps.append(Tex(r"STEP 4: Calculating the squares").scale(0.8))
        all_steps.append(MathTex(r"25 + 144 = c^2", font_size=36))


        # Step 5: Summing the squares
        all_steps.append(Tex(r"STEP 5: Summing the squares").scale(0.8))
        all_steps.append(MathTex(r"169 = c^2", font_size=36))


        # Step 6: Finding the hypotenuse
        all_steps.append(Tex(r"STEP 6: Finding the hypotenuse (taking the square root of both sides)").scale(0.8))
        all_steps.append(MathTex(r"\sqrt{169} = \sqrt{c^2}", font_size=36))


        # Step 7: Solving for c
        all_steps.append(Tex(r"STEP 7: Solving for c").scale(0.8))
        all_steps.append(MathTex(r"c = 13", font_size=36))


        # Step 8: Verification
        all_steps.append(Tex(r"STEP 8: Verification").scale(0.8))
        all_steps.append(MathTex(r"5^2 + 12^2 = 13^2", font_size=36))
        all_steps.append(MathTex(r"25 + 144 = 169", font_size=36))
        all_steps.append(MathTex(r"169 = 169", font_size=36))


        # Final Answer
        all_steps.append(Tex(r"FINAL ANSWER: The length of the hypotenuse is 13 cm.").scale(0.9))


        # ---- Process steps with page management ----
        for i, step in enumerate(all_steps):
            # Page overflow logic
            if len(current_page_steps) >= max_steps_per_page:
                if current_page_steps:
                    self.play(*[FadeOut(mob, shift=UP*0.3) for mob in current_page_steps], run_time=0.5)
                page_number += 1
                page_text = Tex(f"Page {page_number}", color=GRAY, font_size=16)
                page_text.next_to(title, DOWN, buff=0.1)
                self.play(FadeIn(page_text), run_time=0.3)
                self.wait(0.1)
                self.play(FadeOut(page_text), run_time=0.3)
                current_page_steps = []

            # Positioning logic
            if len(current_page_steps) == 0:
                step.to_edge(UP, buff=0.8)
            else:
                step.next_to(current_page_steps[-1], DOWN, buff=0.5)

            # Center all content horizontally
            step.align_to(ORIGIN, RIGHT)
            step.align_to(ORIGIN, LEFT)

            # Scale if too wide
            if step.width > 10:
                step.scale_to_fit_width(10)

            # Animate entrance
            if i % 2 == 0:
                self.play(FadeIn(step, shift=0.1*DOWN), run_time=0.5)
            else:
                self.play(Write(step), run_time=0.6)

            current_page_steps.append(step)
            self.wait(0.2)

        # Highlight final answer
        final_answer = all_steps[-1] #Simplified final answer finding
        highlight = SurroundingRectangle(final_answer, color=GREEN, stroke_width=3, buff=0.1)
        self.play(Create(highlight), final_answer.animate.set_color(GREEN), run_time=0.8)
        self.wait(0.8)

        self.wait(1.5)